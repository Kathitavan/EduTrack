const twilio = require('twilio');

const sendWhatsApp = async (to, message) => {
  // Defensive check for missing keys
  if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN) {
    console.error('❌ Twilio credentials missing! Skipping WhatsApp send.');
    return { success: false, error: 'Internal setup error' };
  }

  try {
    const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
    
    // Twilio WhatsApp expects "whatsapp:+[Number]"
    const formattedTo = to.startsWith('whatsapp:') ? to : `whatsapp:${to}`;

    const result = await client.messages.create({
      body: message,
      from: process.env.TWILIO_WHATSAPP_FROM,
      to: formattedTo
    });
    
    console.log(`✅ WhatsApp sent to ${to} (SID: ${result.sid})`);
    return { success: true, sid: result.sid };
  } catch (error) {
    console.error(`❌ Twilio API Error [${to}]: ${error.message}`);
    return { success: false, error: error.message };
  }
};

module.exports = sendWhatsApp;
