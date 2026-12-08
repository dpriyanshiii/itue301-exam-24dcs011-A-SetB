const appointmentEvents = require('../events/appointmentEvents');

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

appointmentEvents.on('appointment-booked', async (payload) => {
  try {
    const { appointmentNo, doctorName, date, timeSlot } = payload || {};
    const formattedDate =
      date instanceof Date ? date.toISOString().slice(0, 10) : String(date);

    console.log(
      `[REMINDER] start | ${new Date().toISOString()} | Appointment ${appointmentNo} with ${doctorName} on ${formattedDate} at ${timeSlot}`
    );

    // Simulate a 2-second external SMS gateway call asynchronously
    await delay(2000);

    console.log(
      `[REMINDER] done  | ${new Date().toISOString()} | SMS reminder sent for ${appointmentNo}`
    );
  } catch (err) {
    // Catch and log all listener errors so background work never crashes the server
    console.error(
      `[REMINDER] error | ${new Date().toISOString()} | ${err.message}`
    );
  }
});
