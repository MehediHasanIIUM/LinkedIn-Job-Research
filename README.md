# LinkedIn Job Scraper & Market Research Pipeline

A lightweight workflow combining a custom Chrome extension and [Orange Data Mining](https://orangedatamining.com/) to scrape LinkedIn job postings, deduplicate and filter roles by keyword criteria, extract structured **Job Responsibilities** and **Job Requirements** using rule-based matching + a local LLM (`Qwen2.5:1.5b` via Ollama), and generate TF-IDF / Word Cloud visualizations for CV optimization.

---

## Table of Contents
- [Features](#features)
- [Prerequisites](#prerequisites)
- [Directory Setup](#directory-setup)
- [Usage Guide](#usage-guide)
  - [1. Install & Run the Chrome Extension](#1-install--run-the-chrome-extension)
  - [2. Configure the Orange Data Mining Pipeline](#2-configure-the-orange-data-mining-pipeline)
  - [3. Deduplicate & Filter Job Listings](#3-deduplicate--filter-job-listings)
  - [4. Extract Responsibilities & Requirements (Optional — Statistical Analysis)](#4-extract-responsibilities--requirements-optional--statistical-analysis)
  - [5. Generate Word Clouds & Extract CV Keywords](#5-generate-word-clouds--extract-cv-keywords)

---

## Features
- **One-Click CSV Extraction:** Captures `Job URL`, `Job ID`, and full `About the Job` descriptions directly from LinkedIn search results.
- **Automated Deduplication & Filtering:** Merges batch CSV exports, removes duplicate job IDs/postings, and filters listings using custom inclusion/exclusion keyword lists.
- **Hybrid Section Extraction:** Parses *Job Responsibilities* and *Job Requirements* using heading/keyword detection first, falling back to a local Ollama LLM (`qwen2.5:1.5b`) only for unstructured descriptions.
- **NLP & Word Cloud Analysis:** Uses Orange's Text add-on (TF-IDF, term frequency, N-gram filtering) to surface high-priority technical and soft skills for CV tailoring.

---

## Prerequisites
1. **Google Chrome** (for the unpacked `LinkedInExtractor` extension).
2. **Orange Data Mining** — Download and install from [orangedatamining.com/download](https://orangedatamining.com/download/).
   - Open Orange, go to **Options > Add-ons**, and install all available add-ons (specifically **Orange3-Text**).
3. **Ollama + Qwen 2.5 (1.5B)** *(Required only if running the NLP/Word Cloud extraction step)*:
   - Install [Ollama](https://ollama.com/) and pull the lightweight model:
     ```bash
     ollama pull qwen2.5:1.5b
     ```

---

## Directory Setup
Extract the repository archive and place all files and folders directly on your **Desktop** so the relative paths match the `.ows` workflow:

```text
Desktop/
├── LinkedInExtractor/       # Unpacked Chrome extension directory
├── JD_JR_Data_Raw/          # Folder where you will move scraped CSV files
├── stopwords.txt            # Custom stopwords list for Orange Text preprocessing
└── <workflow_name>.ows      # Provided Orange Data Mining workflow file

Usage Guide
1. Install & Run the Chrome Extension
Open Chrome and navigate to chrome://extensions/.

Toggle Developer mode ON (top-right corner).

Click Load unpacked and select the Desktop/LinkedInExtractor folder.

Log in to LinkedIn, navigate to Jobs, and either browse suggested jobs or search for a target role (e.g., "Warehouse", "Business Analyst") with your preferred filters.

Click a job listing on the left panel, open the LinkedInExtractor extension, and click Download CSV.

Tip: For comprehensive market research, spend ~1 hour collecting as many relevant postings as possible (500+ jobs recommended).

Move all downloaded .csv files from your Downloads folder into Desktop/JD_JR_Data_Raw.

Alternative Extraction Methods:

Python (jobspy): Free to use, though LinkedIn rate-limits requests after ~20 jobs (requiring a 30–60 minute cooldown between batches).

Paid APIs: For automated large-scale scraping without rate limits, consider rotating proxy/scraper providers such as Apify.

2. Configure the Orange Data Mining Pipeline
Double-click the provided .ows file on your Desktop to open the workflow in Orange.

Open the Merge Data Python Script node, update the <username> in the input directory path to match your system user, and click Run.

Open the Load Merged Data node and click Reload (you can inspect the combined dataset here).

3. Deduplicate & Filter Job Listings
Open the Include Exclude Words Python Script node and update the <username> in the input directory path.

Customize your filter lists inside the script:

Exclude_rows_with_texts: Add terms you want to filter out of Job Responsibilities and Requirements (e.g., "5 years", "5+", "senior").

Exclude_rows_without_texts: Add mandatory terms you want to see in the role (e.g., "SQL", "Bachelor").

Click Run. The script removes duplicate postings and filters out rows failing your keyword rules.

Open the Load Cleaned Data node and click Reload.

Save or export the cleaned CSV, open it in Excel or Google Sheets, and click the Job URL links directly to apply.

4. Extract Responsibilities & Requirements (Optional — Statistical Analysis)
If you want to analyze keyword frequencies, TF-IDF scores, and word clouds to tailor your CV:

Ensure Ollama is running locally with qwen2.5:1.5b downloaded.

Open the LLM (Qwen 1.5) Python Script node in Orange.

Update the <username> in both the input and output file paths, then click Run.

How it works: The script first parses About the Job text using heading and keyword pattern matching (handling the majority of postings locally without LLM overhead) and invokes qwen2.5:1.5b only for postings whose sections could not be extracted via rules. It outputs Job Responsibilities and Job Requirements as separate columns.

5. Generate Word Clouds & Extract CV Keywords
Open the Preprocess Text node connected to Job Requirements.

Under the Filtering section, load stopwords.txt from your Desktop package.

Adjust the N-gram range depending on the granularity you want to inspect:

1 to 1 (Unigrams): Best for detecting standalone technical tools and skills (e.g., "sql", "python", "excel").

2 to 2 (Bigrams): Best for detecting two-word qualifications and competencies (e.g., "cs graduate", "problem solving", "data analysis").

3 to 3 (Trigrams): Best for detecting experience phrases and role patterns (e.g., "2 year experience", "experience software developer").

Open the Word Cloud widget, review the terms, and export via File > Save Image.

Repeat steps 1–4 for the Job Responsibilities branch.

Extracting Actionable CV Keywords with an LLM
Upload your saved Word Cloud images to ChatGPT, Gemini, or another vision-capable LLM using the prompt below:

Extract the essential [Target Role] job requirements from these word clouds. Remove repeated phrases, fragmented words, and obvious noise. Group the final keywords into:
1. Education
2. Experience
3. Technical Skills
4. Operational Responsibilities
5. Soft Skills