// ====== Smart File Converter Backend ======

const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const cors = require("cors");
const libre = require("libreoffice-convert");

const app = express();
const upload = multer({ dest: "uploads/" });

// ✅ Allow all origins (for frontend connection)
app.use(cors({ origin: "*" }));
app.use(express.json());

// ✅ Serve static frontend files (like index.html)
app.use(express.static("./"));

// ✅ Create folders if not exist
if (!fs.existsSync("uploads")) fs.mkdirSync("uploads");
if (!fs.existsSync("converted")) fs.mkdirSync("converted");

// ✅ PDF → Word conversion
app.post("/convert/pdf-to-word", upload.single("file"), (req, res) => {
  const file = req.file;
  const outputPath = path.join("converted", `${file.originalname}.docx`);

  const fileData = fs.readFileSync(file.path);
  libre.convert(fileData, ".docx", undefined, (err, done) => {
    if (err) {
      console.error(`❌ Error converting file: ${err}`);
      return res.status(500).send("Conversion failed");
    }

    fs.writeFileSync(outputPath, done);
    res.download(outputPath, () => {
      fs.unlinkSync(file.path);
      fs.unlinkSync(outputPath);
    });
  });
});

// ✅ Word → PDF conversion
app.post("/convert/word-to-pdf", upload.single("file"), (req, res) => {
  const file = req.file;
  const outputPath = path.join("converted", `${file.originalname}.pdf`);

  const fileData = fs.readFileSync(file.path);
  libre.convert(fileData, ".pdf", undefined, (err, done) => {
    if (err) {
      console.error(`❌ Error converting file: ${err}`);
      return res.status(500).send("Conversion failed");
    }

    fs.writeFileSync(outputPath, done);
    res.download(outputPath, () => {
      fs.unlinkSync(file.path);
      fs.unlinkSync(outputPath);
    });
  });
});

// ✅ Start the server
app.listen(5000, () => {
  console.log("✅ Server running on http://localhost:5000");
});
