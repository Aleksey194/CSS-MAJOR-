// Проверка почты: node test-mail.js [адрес-получателя]
// Читает те же переменные, что и сервер (.env или окружение). Ничего не меняет в базе.
const fs = require('fs'), path = require('path');
try { const f = path.join(__dirname, '.env'); if (fs.existsSync(f)) process.loadEnvFile(f); } catch (e) { console.log('Не удалось прочитать .env: ' + e.message); }
let nodemailer; try { nodemailer = require('nodemailer'); } catch { console.log('Не установлен nodemailer. Выполните: npm install'); process.exit(1); }
const { SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS } = process.env;
const FROM = process.env.SMTP_FROM || (SMTP_USER ? 'MAJOR CSS <' + SMTP_USER + '>' : '');
if (!SMTP_HOST || !FROM) { console.log('Задайте SMTP_HOST, SMTP_USER, SMTP_PASS (и при необходимости SMTP_FROM) в .env'); process.exit(1); }
const mailer = nodemailer.createTransport({
  host: SMTP_HOST, port: Number(SMTP_PORT || 587), secure: /^(1|true|yes)$/i.test(String(SMTP_SECURE || '')),
  auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASS || '' } : undefined,
  connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 15000
});
(async () => {
  try {
    await mailer.verify();
    console.log('Подключение к ' + SMTP_HOST + ' и вход: OK');
    const to = process.argv[2];
    if (to) {
      await mailer.sendMail({ from: FROM, to, subject: 'Проверка почты MAJOR CSS', text: 'Если вы читаете это письмо, SMTP настроен верно.' });
      console.log('Тестовое письмо отправлено на ' + to + ' (проверьте также «Спам»).');
    } else console.log('Чтобы отправить тестовое письмо: node test-mail.js you@example.com');
  } catch (e) {
    console.log('Ошибка SMTP: ' + e.message);
    if (e.response) console.log('Ответ сервера: ' + e.response);
    console.log('Частые причины: обычный пароль вместо пароля для внешнего приложения; SMTP_FROM не совпадает с SMTP_USER; не тот порт/SECURE.');
    process.exit(1);
  }
})();
