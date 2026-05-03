const fs = require('fs');
const http = require('http');

const boundary = '----WebKitFormBoundary7MA4YWxkTrZu0gW';
let postData = `--${boundary}\r\n`;
postData += `Content-Disposition: form-data; name="file"; filename="test.txt"\r\n`;
postData += `Content-Type: text/plain\r\n\r\n`;
postData += `dummy text content for extraction with enough length so it passes the fifty character minimum requirement we placed in the api route.\r\n`;
postData += `--${boundary}\r\n`;
postData += `Content-Disposition: form-data; name="fileId"\r\n\r\n`;
postData += `dummyFileId\r\n`;
postData += `--${boundary}--\r\n`;

const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/api/admin/extract-questions',
  method: 'POST',
  headers: {
    'Content-Type': `multipart/form-data; boundary=${boundary}`,
    'Content-Length': Buffer.byteLength(postData)
  }
};

const req = http.request(options, res => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => console.log('Response:', res.statusCode, data));
});

req.on('error', e => console.error('Error:', e));
req.write(postData);
req.end();
