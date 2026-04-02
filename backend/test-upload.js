require('dotenv').config({path: './backend/.env'});
const { uploadMaterial } = require('./controllers/materialController');
const req = {
  body: { title: "Test", subjectId: "Data Structures & Algorithm", classId: "650000000000000000000000" },
  file: { filename: "test.pdf", mimetype: "application/pdf", size: 100 },
  user: { userId: "650000000000000000000000" }
};
const res = {
  status: function(s) { console.log('status', s); return this; },
  json: function(j) { console.log('json', j); return this; }
};
const next = function(e) { console.log('next error:', e); process.exit(1);};    
require('./config/db')(); 
setTimeout(() => { uploadMaterial(req, res, next).then(()=>{process.exit(0)}); }, 1000);
