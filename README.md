# SD-WAN Lecture Processing Pipeline

A multi-agent AI system that processes lecture transcripts through a 6-step pipeline to generate comprehensive educational materials including beat sheets, study guides, HTML content, slide outlines, lab exercises, and quizzes.

## 🚀 Features

- **6 Specialized AI Agents** working in a coordinated pipeline
- **Sequential + Parallel Execution** for optimal performance
- **Beautiful Web UI** for easy interaction
- **OpenRouter Integration** using the stepfun/step-3.5-flash model
- **File Upload & Text Input** for transcripts
- **Output Viewer** with copy and download functionality

## 📋 Pipeline Overview

### Sequential Phase (Must run in order)

| Step | Agent | Role | Output |
|------|-------|------|--------|
| 1 | Teaching Beats | Curriculum Analyst | Beat Sheet (JSON) |
| 2 | Post-Lecture Notes | Technical Writer | Study Guide (Markdown) |

### Parallel Phase (Runs simultaneously after Step 2)

| Step | Agent | Role | Output |
|------|-------|------|--------|
| 3 | HTML Converter | Web Designer | HTML Content |
| 4 | Slide Outline | Instructional Designer | Slide Deck Outline |
| 5 | Lab Designer | Lab Designer | Lab Exercises |
| 6 | Quiz Generator | Assessment Designer | Quiz + Answer Key |

## 🏗️ Architecture

```
┌─────────────────┐     ┌─────────────────┐
│   Transcript    │     │   Curriculum    │
│   (Input)       │     │   (Reference)   │
└────────┬────────┘     └────────┬────────┘
         │                       │
         └───────────┬───────────┘
                     │
         ┌───────────▼───────────┐
         │      Agent 1          │
         │   Teaching Beats      │
         └───────────┬───────────┘
                     │
         ┌───────────▼───────────┐
         │      Agent 2          │
         │  Post-Lecture Notes   │
         └───────────┬───────────┘
                     │
         ┌───────────┼───────────────────────────────┐
         │           │                               │
    ┌────▼────┐ ┌────▼────┐ ┌────────▼────────┐ ┌────▼────┐
    │ Agent 3 │ │ Agent 4 │ │    Agent 5      │ │ Agent 6 │
    │  HTML   │ │ Slides  │ │      Labs       │ │  Quiz   │
    └─────────┘ └─────────┘ └─────────────────┘ └─────────┘
```

## 📁 Project Structure

```
Agentic Project/
├── server/
│   ├── index.js              # Main Express server
│   ├── services/
│   │   ├── openrouter.js     # OpenRouter API client
│   │   └── fileHandler.js    # File operations
│   ├── agents/
│   │   ├── agent1-beats.js   # Step 1: Teaching Beats
│   │   ├── agent2-notes.js   # Step 2: Study Guide
│   │   ├── agent3-html.js    # Step 3: HTML Converter
│   │   ├── agent4-slides.js  # Step 4: Slide Outline
│   │   ├── agent5-labs.js    # Step 5: Lab Designer
│   │   └── agent6-quiz.js    # Step 6: Quiz Generator
│   └── prompts/
│       ├── agent1-beats.txt
│       ├── agent2-notes.txt
│       ├── agent3-html.txt
│       ├── agent4-slides.txt
│       ├── agent5-labs.txt
│       └── agent6-quiz.txt
├── public/
│   ├── index.html            # Main UI
│   ├── styles.css            # Styling
│   └── app.js                # Frontend JavaScript
├── data/
│   ├── sample-transcript.txt # Test transcript
│   ├── course-curriculum.md  # Curriculum reference
│   └── outputs/              # Generated outputs
├── package.json
└── README.md
```

## 🛠️ Installation

1. **Navigate to the project directory:**
   ```bash
   cd "D:\Data Strcutures And Algorithms\Agentic Project"
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the server:**
   ```bash
   npm start
   ```

4. **Open in browser:**
   ```
   http://localhost:3000
   ```

## 🔑 API Key Setup

1. Get your API key from [OpenRouter](https://openrouter.ai/)
2. Enter the API key in the header input field
3. Click "Save Key" to store it for the session

The API key is stored in your browser's localStorage for convenience.

## 📖 Usage

### Basic Workflow

1. **Set API Key**: Enter your OpenRouter API key and click "Save Key"

2. **Provide Transcript**: Either:
   - Upload a `.txt` or `.md` file
   - Paste transcript text directly

3. **Run Sequential Phase**: Click "Run Sequential (Steps 1-2)"
   - This will run Agent 1 (Teaching Beats) followed by Agent 2 (Study Guide)

4. **Run Parallel Phase**: Click "Run Parallel (Steps 3-6)"
   - This will run Agents 3-6 simultaneously

5. **View Outputs**: Click "View" on any completed agent to see the output

### Individual Agent Control

You can also run agents individually:
- Click "Run" on any agent card
- Dependencies are enforced (Step 2 requires Step 1, etc.)

### Output Management

- **Copy**: Copy output to clipboard
- **Download**: Download as a file
- **Tabs**: Switch between different step outputs

## 🎨 UI Features

- **Modern Design**: Clean, professional interface
- **Responsive**: Works on desktop and mobile
- **Real-time Status**: Visual indicators for agent states
- **Drag & Drop**: Easy file upload
- **Toast Notifications**: Feedback for all actions

## 📝 Sample Data

The project includes a sample transcript for testing:

```
[Session Start]

Instructor: Day 1. Today we will understand why SD-WAN exists...
[...full transcript in data/sample-transcript.txt]

[Session End]
```

## 🔧 Configuration

### Environment Variables

Create a `.env` file (optional):

```env
PORT=3000
```

### Model Configuration

The default model is `stepfun/step-3.5-flash:free`. To change it, edit `server/services/openrouter.js`:

```javascript
const MODEL = 'your-preferred-model';
```

## 📊 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/key` | Save API key |
| POST | `/api/validate-key` | Validate API key |
| POST | `/api/transcript/upload` | Upload transcript file |
| POST | `/api/transcript/text` | Submit transcript text |
| GET | `/api/curriculum` | Get course curriculum |
| GET | `/api/status` | Get pipeline status |
| POST | `/api/run/:step` | Run specific agent |
| GET | `/api/output/:step` | Get agent output |
| POST | `/api/run-sequential` | Run Steps 1-2 |
| POST | `/api/run-parallel` | Run Steps 3-6 |
| POST | `/api/reset` | Reset pipeline |

## 🐛 Troubleshooting

### Common Issues

1. **"API key not set" error**
   - Make sure you've entered and saved your API key

2. **"Step X must be completed first"**
   - Follow the sequential order: Step 1 → Step 2 → Steps 3-6

3. **Empty output**
   - Check that the transcript has content
   - Verify your API key is valid

4. **Server won't start**
   - Ensure port 3000 is available
   - Run `npm install` to install dependencies

## 📄 License

MIT License

## 🤝 Contributing

Feel free to submit issues and pull requests to improve this project.

## 🙏 Acknowledgments

- OpenRouter for AI model access
- Express.js for the backend framework
- The stepfun/step-3.5-flash model for AI processing
