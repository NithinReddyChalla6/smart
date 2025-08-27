import os
import spacy
from flask import Flask, request, jsonify
from werkzeug.utils import secure_filename
import docx
import PyPDF2
from collections import defaultdict

UPLOAD_FOLDER = 'uploads'
ALLOWED_EXTENSIONS = {'pdf', 'doc', 'docx'}

app = Flask(__name__)
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

# Check if a file's extension is allowed
def allowed_file(filename):
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

# Extract text from DOCX
def get_docx_text(path):
    try:
        doc = docx.Document(path)
        text = [p.text for p in doc.paragraphs]
        return ' '.join(text)
    except Exception as e:
        print(f"Error reading DOCX file: {e}")
        return ""

# Extract text from PDF
def get_pdf_text(path):
    try:
        text = ''
        with open(path, 'rb') as file:
            reader = PyPDF2.PdfReader(file)
            for page in reader.pages:
                text += page.extract_text() or ''
        return text
    except Exception as e:
        print(f"Error reading PDF file: {e}")
        return ""

# Calculate score by comparing JD skills to resume text
def calculate_score(text, jd_text):
    text_lower = text.lower()
    jd_lower = jd_text.lower()

    # Simple skill extraction: split words (could use NLP for better results)
    jd_skills = set([w.strip() for w in jd_lower.split() if len(w) > 2])
    
    score = 0
    matched_skills = []

    for skill in jd_skills:
        if skill in text_lower:
            score += 1
            matched_skills.append(skill)

    total = len(jd_skills)
    percentage = (score / total) * 100 if total > 0 else 0

    return {
        "score": score,
    }

@app.route('/')
def index():
    return "<h1>Smart Resume Shortlister API is running.</h1>"

@app.route('/process', methods=['POST'])
def process_resume():
    if 'file' not in request.files or 'job_description' not in request.form:
        return jsonify({"error": "File and Job Description are required"}), 400

    file = request.files['file']
    job_description = request.form['job_description']

    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400
    # if both file and file extenction are true then we are collecting file path 
    if file and allowed_file(file.filename):
        filename = secure_filename(file.filename)
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)

        os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
        file.save(filepath)

        # Extract resume text
        file_extension = filename.rsplit('.', 1)[1].lower()
        if file_extension in ['doc', 'docx']:
            text = get_docx_text(filepath)
        elif file_extension == 'pdf':
            text = get_pdf_text(filepath)
        else:
            return jsonify({"error": "Unsupported file type"}), 400

        # Extract entities with Spacy
        try:
            nlp = spacy.load("en_core_web_sm")
            doc = nlp(text)
            entities = defaultdict(list)
            for ent in doc.ents:
                entities[ent.label_].append(ent.text)
        except Exception as e:
            return jsonify({"error": f"Error during NLP processing: {e}"}), 500

        # Score calculation
        score_data = calculate_score(text, job_description)

        return jsonify({
            "message": "Resume processed successfully",
            "extracted_entities": entities,
            "text_preview": text[:200] + "..." if len(text) > 200 else text,
            "score": score_data
        }), 200

    return jsonify({"error": "File type not allowed"}), 400

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)