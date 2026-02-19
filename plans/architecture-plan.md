# SD-WAN Lecture Processing Agent Pipeline - Architecture Plan

## Project Overview

This project creates a multi-agent system that processes lecture transcripts through a 6-step pipeline to generate educational materials including beat sheets, study guides, HTML content, slide outlines, lab exercises, and quizzes.

## System Architecture

### High-Level Flow Diagram

```mermaid
flowchart TB
    subgraph Input
        T[Transcript File]
        C[Course Curriculum MD]
        K[API Key]
    end
    
    subgraph Sequential Phase
        A1[Agent 1: Teaching Beats]
        A2[Agent 2: Post-Lecture Notes]
    end
    
    subgraph Parallel Phase
        A3[Agent 3: HTML Converter]
        A4[Agent 4: Slide Outline]
        A5[Agent 5: Lab Designer]
        A6[Agent 6: Quiz Generator]
    end
    
    subgraph Output
        O1[Beat Sheet JSON]
        O2[Study Guide MD]
        O3[HTML Content]
        O4[Slide Outline]
        O5[Lab Exercises]
        O6[Quiz and Answer Key]
    end
    
    T --> A1
    C --> A1
    C --> A2
    A1 --> A2
    A1 --> A3
    A1 --> A4
    A1 --> A5
    A1 --> A6
    A2 --> A3
    A2 --> A4
    A2 --> A5
    A2 --> A6
    T --> A2
    T --> A4
    T --> A5
    T --> A6
    
    A1 --> O1
    A2 --> O2
    A3 --> O3
    A4 --> O4
    A5 --> O5
    A6 --> O6
```

### Technology Stack

| Layer | Technology | Purpose |
|-------|------------|---------|
| Frontend | HTML5, CSS3, Vanilla JavaScript | User interface for agent control |
| Backend | Node.js with Express | API server and agent orchestration |
| AI Integration | OpenRouter API | Access to stepfun/step-3.5-flash model |
| File Handling | Node.js fs module | Read transcripts, write outputs |
| Styling | Custom CSS with modern design | Beautiful, responsive UI |

## Project Structure

```
Agentic Project/
├── server/
│   ├── index.js              # Main Express server
│   ├── routes/
│   │   └── agents.js         # Agent API endpoints
│   ├── services/
│   │   ├── openrouter.js     # OpenRouter API client
│   │   └── fileHandler.js    # File read/write operations
│   ├── agents/
│   │   ├── agent1-beats.js       # Teaching Beats Agent
│   │   ├── agent2-notes.js       # Post-Lecture Notes Agent
│   │   ├── agent3-html.js        # HTML Converter Agent
│   │   ├── agent4-slides.js      # Slide Outline Agent
│   │   ├── agent5-labs.js        # Lab Designer Agent
│   │   └── agent6-quiz.js        # Quiz Generator Agent
│   └── prompts/
│       ├── beat-sheet.txt        # Agent 1 system prompt
│       ├── post-lecture.txt      # Agent 2 system prompt
│       ├── html-converter.txt    # Agent 3 system prompt
│       ├── slide-outline.txt     # Agent 4 system prompt
│       ├── lab-designer.txt      # Agent 5 system prompt
│       └── quiz-generator.txt    # Agent 6 system prompt
├── public/
│   ├── index.html           # Main UI
│   ├── styles.css           # Custom styling
│   └── app.js               # Frontend JavaScript
├── data/
│   ├── sample-transcript.txt     # Test transcript
│   ├── course-curriculum.md      # Curriculum reference
│   └── outputs/                  # Generated outputs folder
│       ├── step1-beats.json
│       ├── step2-notes.md
│       ├── step3-content.html
│       ├── step4-slides.md
│       ├── step5-labs.md
│       └── step6-quiz.md
├── package.json
└── README.md
```

## Agent Specifications

### Agent 1: Teaching Beats Generator

**Role:** Curriculum Analyst

**Inputs:**
- Lecture transcript
- Course curriculum markdown

**Outputs:**
- JSON beat sheet with:
  - Header: Module, Day, Lesson(s) Covered
  - Lane A: Phases with 2-4 beats each
  - Lane B: Logistics items

**Execution Mode:** Sequential - Must complete first

### Agent 2: Post-Lecture Notes

**Role:** Technical Writer

**Inputs:**
- Lecture transcript
- Step 1 beat sheet
- Course curriculum

**Outputs:**
- Markdown study guide with sections:
  - Header
  - The Big Picture
  - Contents at a Glance
  - Core Concepts - Beat-Driven
  - Lab / Configuration if applicable
  - Gotchas and Troubleshooting
  - Summary / Key Takeaways
  - At least one MCQ

**Execution Mode:** Sequential - Must wait for Agent 1

### Agent 3: HTML Converter

**Role:** Web Designer

**Inputs:**
- Step 2 notes

**Outputs:**
- Valid HTML starting with `<main>` and ending with `</main>`
- No markdown artifacts

**Execution Mode:** Parallel - Can run with Agents 4, 5, 6

### Agent 4: Slide Outline

**Role:** Instructional Designer

**Inputs:**
- Transcript for speaker cues
- Notes for bullets
- Beats for structure
- Audience: Beginner networking
- Duration: 60 min

**Outputs:**
- Part 1: Deck Blueprint
- Part 2: Slide-by-slide outline with 8-12 slides

**Execution Mode:** Parallel - Can run with Agents 3, 5, 6

### Agent 5: Lab Designer

**Role:** Lab Designer

**Inputs:**
- Transcript
- Beats
- Notes

**Outputs:**
- If fewer than 5 related commands: No hands-on lab message
- Otherwise: Exercise 1A with topology + commands

**Execution Mode:** Parallel - Can run with Agents 3, 4, 6

### Agent 6: Quiz Generator

**Role:** Assessment Designer

**Inputs:**
- Beats
- Notes
- Transcript

**Outputs:**
- SECTION 1: QUIZ with 6-10 mixed questions
- SECTION 2: ANSWER KEY

**Execution Mode:** Parallel - Can run with Agents 3, 4, 5

## UI Design Specifications

### Main Dashboard Layout

```
+----------------------------------------------------------+
|  SD-WAN Lecture Processing Pipeline                       |
|  [API Key Input Field] [Save Key Button]                 |
+----------------------------------------------------------+
|  Pipeline Status: [Not Started / In Progress / Complete] |
+----------------------------------------------------------+
|                                                          |
|  +------------------+  +------------------+              |
|  | Agent 1: Beats   |  | Agent 2: Notes   |              |
|  | [Run] [View]     |  | [Run] [View]     |              |
|  | Status: Pending  |  | Status: Waiting  |              |
|  +------------------+  +------------------+              |
|                                                          |
|  +--------+  +--------+  +--------+  +--------+         |
|  |Agent 3 |  |Agent 4 |  |Agent 5 |  |Agent 6 |         |
|  | HTML   |  | Slides |  | Labs   |  | Quiz   |         |
|  |[Run]   |  |[Run]   |  |[Run]   |  |[Run]   |         |
|  +--------+  +--------+  +--------+  +--------+         |
|                                                          |
+----------------------------------------------------------+
|  Output Viewer                                           |
|  [Tabs for each agent output]                           |
|  +----------------------------------------------------+ |
|  |                                                    | |
|  |  Content display area                              | |
|  |                                                    | |
|  +----------------------------------------------------+ |
+----------------------------------------------------------+
|  [Run All Sequential] [Run Parallel Agents]              |
+----------------------------------------------------------+
```

### Color Scheme

- Primary: #2563eb - Blue for main actions
- Secondary: #10b981 - Green for success states
- Warning: #f59e0b - Orange for waiting states
- Error: #ef4444 - Red for failures
- Background: #f8fafc - Light gray
- Cards: #ffffff - White
- Text: #1e293b - Dark slate

### Features

1. **API Key Management**
   - Secure input field with show/hide toggle
   - Local storage persistence option
   - Validation on save

2. **Agent Control Panel**
   - Individual run buttons per agent
   - Status indicators: Pending, Running, Complete, Error
   - View output buttons
   - Dependencies shown visually

3. **Output Viewer**
   - Tabbed interface for each step
   - Syntax highlighting for code/HTML
   - Copy to clipboard functionality
   - Download as file option

4. **Progress Tracking**
   - Overall pipeline status
   - Individual agent progress
   - Execution time display

## API Endpoints

### Backend Routes

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/key | Save API key to session |
| POST | /api/transcript | Upload transcript file |
| GET | /api/curriculum | Get course curriculum |
| POST | /api/agents/run/:id | Run specific agent |
| POST | /api/agents/run-sequential | Run agents 1-2 in sequence |
| POST | /api/agents/run-parallel | Run agents 3-6 in parallel |
| GET | /api/agents/status | Get all agent statuses |
| GET | /api/outputs/:step | Get specific output |

## Execution Flow

### Sequential Phase

1. User enters API key and uploads transcript
2. User clicks Run on Agent 1 or Run Sequential
3. Agent 1 processes transcript + curriculum
4. Beat sheet output saved
5. Agent 2 automatically triggered if in sequential mode
6. Study guide output saved

### Parallel Phase

7. After Agent 2 completes, Agents 3-6 can run
8. Each agent receives: transcript + beats + notes
9. All four agents process simultaneously
10. Individual outputs saved as they complete

## Error Handling

- API key validation before any agent runs
- Transcript file validation
- Agent dependency checking
- API rate limiting handling
- Timeout handling for long requests
- Graceful error messages in UI

## Security Considerations

- API key stored in memory only, not persisted
- Input sanitization for file uploads
- CORS configuration for local development
- No external dependencies for core functionality
