const nodemailer = require('nodemailer');
const formidable = require('formidable');

// The endpoint needs SMTP_USER, SMTP_APP_PASSWORD and MAIL_TO in Vercel's
// environment variables. Credentials must NEVER be placed in HTML or GitHub.
const ALLOWED_TYPES = new Set(['image/jpeg','image/png','image/webp','application/pdf']);
const MAX_FILE = 3 * 1024 * 1024;
const MAX_TOTAL = 5 * 1024 * 1024;
const text = (v, limit=4000) => String(Array.isArray(v) ? v[0] || '' : v || '').trim().slice(0,limit);
const escapeHtml = (str) => String(str).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') { res.setHeader('Allow','POST'); return res.status(405).json({error:'Method not allowed.'}); }
  if (!process.env.SMTP_USER || !process.env.SMTP_APP_PASSWORD || !process.env.MAIL_TO) {
    return res.status(503).json({error:'Messaging is not configured yet. Please email us directly.'});
  }
  try {
    const { fields, files } = await new Promise((resolve,reject)=> {
      const form = formidable({ multiples:true, maxFileSize:MAX_FILE, maxTotalFileSize:MAX_TOTAL, maxFiles:4, allowEmptyFiles:false });
      form.parse(req,(err,fields,files)=>err?reject(err):resolve({fields,files}));
    });
    const type = text(fields.type,16);
    const name = text(fields.fullName,100), email=text(fields.email,180), phone=text(fields.phone,25), message=text(fields.message,4000);
    const business=text(fields.businessName,120), pkg=text(fields.package,120), subject=text(fields.subject,100);
    if (!['order','question'].includes(type) || !name || !email || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({error:'Please complete the required fields correctly.'});
    }
    if (type==='order' && (!business || !pkg)) return res.status(400).json({error:'Business name and package are required.'});
    if (type==='question' && !subject) return res.status(400).json({error:'Please select a question topic.'});
    const uploadFiles = type === 'order' ? ['businessFiles','paymentProof'].flatMap(key=>files[key] ? [].concat(files[key]) : []) : [];
    if (uploadFiles.length>4 || uploadFiles.reduce((sum,f)=>sum+f.size,0)>MAX_TOTAL || uploadFiles.some(f=>!ALLOWED_TYPES.has(f.mimetype)||f.size>MAX_FILE)) {
      return res.status(400).json({error:'Invalid attachment. Please use JPG, PNG, WebP or PDF under the file limits.'});
    }
    const fieldsToSend = [
      ['Request type',type==='order'?'Website project request':'Customer question'],['Name',name],['Email',email],['Phone',phone],
      ...(type==='order'?[['Business',business],['Package',pkg]]:[['Topic',subject]]),['Message',message],['Attachments',uploadFiles.length+' file(s)']
    ];
    const html = '<h2>New Zemen Labs '+(type==='order'?'project request':'question')+'</h2><table cellpadding="7">'+fieldsToSend.map(([k,v])=>'<tr><td><strong>'+escapeHtml(k)+'</strong></td><td style="white-space:pre-wrap">'+escapeHtml(v)+'</td></tr>').join('')+'</table><p>Payment evidence is unverified until reviewed manually.</p>';
    const transporter = nodemailer.createTransport({host:'smtp.gmail.com',port:465,secure:true,auth:{user:process.env.SMTP_USER,pass:process.env.SMTP_APP_PASSWORD}});
    await transporter.sendMail({from:process.env.SMTP_USER,to:process.env.MAIL_TO,replyTo:email,subject:'Zemen Labs | '+(type==='order'?'New website request':'New customer question'),html,
      attachments:uploadFiles.map(f=>({filename:f.originalFilename||'attachment',path:f.filepath,contentType:f.mimetype}))});
    res.setHeader('Cache-Control','no-store');
    return res.status(200).json({success:true});
  } catch(err) {
    console.error('Contact endpoint error:',err.message);
    return res.status(500).json({error:err.code==='LIMIT_FILE_SIZE'?'Attachment is too large.':'Unable to deliver your message. Please try again or email us directly.'});
  }
};
