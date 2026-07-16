const connectDB = require('../config/db');

exports.wed = async (req, res) => {
  try {

    console.log("Received request");
    return false;

    const {
      ministry_id,
      state_id,
      user_id,
      start_date,
      end_date
    } = req.query;

    const db = await connectDB();

    let query = `
      SELECT SUM(p.participants_number) AS totalparticipants
      FROM wed_pre_campaign_reports p
      JOIN users u ON u.id = p.user_id
      WHERE 1=1
    `;

    const params = [];

    if (ministry_id) {
      query += ` AND u.ministry_id = ?`;
      params.push(ministry_id);
    }

    if (state_id) {
      query += ` AND p.state = ?`;
      params.push(state_id);
    }

    if (user_id) {
      query += ` AND p.user_id = ?`;
      params.push(user_id);
    }

    if (start_date) {
      query += ` AND DATE(p.start_date) >= ?`;
      params.push(start_date);
    }

    if (end_date) {
      query += ` AND DATE(p.end_date) <= ?`;
      params.push(end_date);
    }

    const [rows] = await db.execute(query, params);

    res.json({
      success: true,
      data: rows[0]?.totalparticipants || 0
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};