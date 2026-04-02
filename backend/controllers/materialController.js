const CourseMaterial = require('../models/CourseMaterial');
const cloudinary = require('../config/cloudinary');
const Subject = require('../models/Subject');
const Class = require('../models/Class');

// Upload course material
exports.uploadMaterial = async (req, res, next) => {
  try {
    const { title, description, subjectId, classId, topic } = req.body;

    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    let finalSubjectId = subjectId;

    // If the subjectId is not a valid ObjectId (i.e. user typed a new subject string)
    if (subjectId && !subjectId.match(/^[0-9a-fA-F]{24}$/)) {
      // Try to find if it already exists
      let existingSub = await Subject.findOne({ name: { $regex: new RegExp(`^${subjectId}$`, 'i') } });
      if (!existingSub) {
         existingSub = new Subject({ name: subjectId, code: subjectId.substring(0, 3).toUpperCase() + Math.floor(Math.random()*100) });
         await existingSub.save();
      }
      finalSubjectId = existingSub._id;
    }

    if (classId && finalSubjectId) {
       const targetClass = await Class.findById(classId);
       if (targetClass) {
          // Ensure subject is available to all sections of the same Grade
          await Class.updateMany(
             { name: targetClass.name }, 
             { $addToSet: { subjects: finalSubjectId } }
          );
       }
    }

    // Determine proper file type
    let generatedFileType = 'other';
    if (req.file.mimetype.includes('pdf')) {
        generatedFileType = 'pdf';
    } else if (req.file.mimetype.includes('image')) {
        generatedFileType = 'jpg';
    } else if (req.file.mimetype.includes('video')) {
        generatedFileType = 'video';
    } else if (req.file.mimetype.includes('word') || req.file.mimetype.includes('document')) {
        generatedFileType = 'doc';
    }

    const material = new CourseMaterial({
      title,
      description,
      subject: finalSubjectId || undefined,
      class: classId || undefined,
      topic,
      uploadedBy: req.user.userId,
      fileUrl: `/uploads/materials/${req.file.filename}`,
      fileType: generatedFileType,
      fileSize: req.file.size,
    });

    await material.save();

    res.status(201).json({
      message: 'Material uploaded successfully',
      data: material,
    });
  } catch (error) {
    next(error);
  }
};

// Get materials by subject
exports.getMaterialsBySubject = async (req, res, next) => {
  try {
    const { subjectId, classId } = req.query;
    const query = { isPublished: true };

    if (subjectId) {
      query.subject = subjectId;
    }
    if (classId) {
      query.class = classId;
    }

    const materials = await CourseMaterial.find(query)
      .populate('uploadedBy', 'firstName lastName')
      .populate('subject', 'name')
      .populate('class', 'name section')
      .sort('-uploadDate');

    res.json({
      message: 'Materials fetched successfully',
      data: materials,
    });
  } catch (error) {
    next(error);
  }
};

// Get materials by class
exports.getMaterialsByClass = async (req, res, next) => {
  try {
    const { classId } = req.params;

    const materials = await CourseMaterial.find({ class: classId, isPublished: true })
      .populate('uploadedBy', 'firstName lastName')
      .populate('subject', 'name code')
      .sort('-uploadDate');

    res.json({
      message: 'Class materials fetched successfully',
      data: materials,
    });
  } catch (error) {
    next(error);
  }
};

// Get material by ID
exports.getMaterialById = async (req, res, next) => {
  try {
    const material = await CourseMaterial.findById(req.params.id)
      .populate('uploadedBy', 'firstName lastName')
      .populate('subject', 'name');

    if (!material) {
      return res.status(404).json({ message: 'Material not found' });
    }

    res.json({
      message: 'Material fetched successfully',
      data: material,
    });
  } catch (error) {
    next(error);
  }
};

// Delete material
exports.deleteMaterial = async (req, res, next) => {
  try {
    const material = await CourseMaterial.findById(req.params.id);

    if (!material) {
      return res.status(404).json({ message: 'Material not found' });
    }

    // Delete from Cloudinary
    if (material.fileUrl) {
      try {
        await cloudinary.uploader.destroy(material.fileUrl);
      } catch (error) {
        console.error('Error deleting from Cloudinary:', error);
      }
    }

    await CourseMaterial.findByIdAndDelete(req.params.id);

    res.json({ message: 'Material deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// Publish/Unpublish material
exports.togglePublish = async (req, res, next) => {
  try {
    const material = await CourseMaterial.findById(req.params.id);

    if (!material) {
      return res.status(404).json({ message: 'Material not found' });
    }

    material.isPublished = !material.isPublished;
    await material.save();

    res.json({
      message: 'Material publish status updated',
      data: material,
    });
  } catch (error) {
    next(error);
  }
};
