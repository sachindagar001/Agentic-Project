/**
 * File Handler Service
 * Handles reading and writing files for the pipeline
 */

const fs = require('fs');
const path = require('path');

// Base paths
const DATA_DIR = path.join(__dirname, '../../data');
const OUTPUTS_DIR = path.join(DATA_DIR, 'outputs');

// Ensure outputs directory exists
function ensureOutputsDir() {
    if (!fs.existsSync(OUTPUTS_DIR)) {
        fs.mkdirSync(OUTPUTS_DIR, { recursive: true });
    }
}

/**
 * Read the course curriculum file
 * @returns {string} - The curriculum content
 */
function readCurriculum() {
    const curriculumPath = path.join(DATA_DIR, 'course-curriculum.md');
    try {
        return fs.readFileSync(curriculumPath, 'utf-8');
    } catch (error) {
        throw new Error(`Failed to read curriculum file: ${error.message}`);
    }
}

/**
 * Read the sample transcript file
 * @returns {string} - The transcript content
 */
function readSampleTranscript() {
    const transcriptPath = path.join(DATA_DIR, 'sample-transcript.txt');
    try {
        return fs.readFileSync(transcriptPath, 'utf-8');
    } catch (error) {
        throw new Error(`Failed to read sample transcript file: ${error.message}`);
    }
}

/**
 * Save output from an agent step
 * @param {number} step - The step number (1-6)
 * @param {string} content - The content to save
 * @param {string} extension - File extension (default: 'md')
 * @returns {string} - The path where the file was saved
 */
function saveOutput(step, content, extension = 'md') {
    ensureOutputsDir();
    
    const filenames = {
        1: `step1-beats.json`,
        2: `step2-notes.md`,
        3: `step3-content.html`,
        4: `step4-slides.md`,
        5: `step5-labs.md`,
        6: `step6-quiz.md`
    };

    const filename = filenames[step] || `step${step}-output.${extension}`;
    const outputPath = path.join(OUTPUTS_DIR, filename);
    
    fs.writeFileSync(outputPath, content, 'utf-8');
    return outputPath;
}

/**
 * Read a previously saved output
 * @param {number} step - The step number (1-6)
 * @returns {string|null} - The content or null if not found
 */
function readOutput(step) {
    ensureOutputsDir();
    
    const filenames = {
        1: `step1-beats.json`,
        2: `step2-notes.md`,
        3: `step3-content.html`,
        4: `step4-slides.md`,
        5: `step5-labs.md`,
        6: `step6-quiz.md`
    };

    const filename = filenames[step];
    if (!filename) return null;

    const outputPath = path.join(OUTPUTS_DIR, filename);
    
    try {
        return fs.readFileSync(outputPath, 'utf-8');
    } catch (error) {
        return null;
    }
}

/**
 * Check if an output exists for a step
 * @param {number} step - The step number (1-6)
 * @returns {boolean} - True if output exists
 */
function outputExists(step) {
    const filenames = {
        1: `step1-beats.json`,
        2: `step2-notes.md`,
        3: `step3-content.html`,
        4: `step4-slides.md`,
        5: `step5-labs.md`,
        6: `step6-quiz.md`
    };

    const filename = filenames[step];
    if (!filename) return false;

    const outputPath = path.join(OUTPUTS_DIR, filename);
    return fs.existsSync(outputPath);
}

/**
 * Save uploaded transcript to temp location
 * @param {string} content - The transcript content
 * @returns {string} - The path where saved
 */
function saveTranscript(content) {
    ensureOutputsDir();
    const outputPath = path.join(OUTPUTS_DIR, 'current-transcript.txt');
    fs.writeFileSync(outputPath, content, 'utf-8');
    return outputPath;
}

/**
 * Read the current working transcript
 * @returns {string} - The transcript content
 */
function readCurrentTranscript() {
    // First try the uploaded/current transcript
    const currentPath = path.join(OUTPUTS_DIR, 'current-transcript.txt');
    if (fs.existsSync(currentPath)) {
        return fs.readFileSync(currentPath, 'utf-8');
    }
    // Fall back to sample
    return readSampleTranscript();
}

module.exports = {
    readCurriculum,
    readSampleTranscript,
    readCurrentTranscript,
    saveOutput,
    readOutput,
    outputExists,
    saveTranscript
};
