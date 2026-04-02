const Timetable = require('../models/Timetable');

exports.getTimetableByClass = async (req, res) => {
  try {
    const timetable = await Timetable.findOne({ class: req.params.classId })
      .populate({
        path: 'schedule.periods.subject',
        select: 'name code'
      })
      .populate({
        path: 'schedule.periods.teacher',
        select: 'firstName lastName'
      });
      
    if (!timetable) {
      return res.status(200).json({ data: null, message: 'Timetable not found for this class' });
    }
    res.status(200).json({ data: timetable });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching timetable', error: error.message });
  }
};

exports.upsertTimetable = async (req, res) => {
  try {
    const { classId, schedule, academicYear, effectiveFrom, effectiveUntil } = req.body;
    
    let timetable = await Timetable.findOne({ class: classId });
    if (timetable) {
      timetable.schedule = schedule;
      timetable.academicYear = academicYear;
      timetable.effectiveFrom = effectiveFrom;
      timetable.effectiveUntil = effectiveUntil;
      await timetable.save();
    } else {
      timetable = await Timetable.create({
        class: classId,
        schedule,
        academicYear,
        effectiveFrom,
        effectiveUntil
      });
    }
    
    res.status(200).json({ message: 'Timetable saved successfully', data: timetable });
  } catch (error) {
    res.status(500).json({ message: 'Error saving timetable', error: error.message });
  }
};
