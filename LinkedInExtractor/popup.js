document.getElementById('extractBtn').addEventListener('click', async () => {
  const status = document.getElementById('status');
  const btn = document.getElementById('extractBtn');
  
  status.textContent = "Extracting data...";
  status.style.color = "#333";
  btn.disabled = true;

  try {
  
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
   
    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: extractJobData
    });

    if (results && results[0] && results[0].result) {
      const data = results[0].result;
      
      if (data.error) {
        status.textContent = "Error" + data.error;
        status.style.color = "red";
      } else {

        const escapeCsv = (str) => `"${String(str).replace(/"/g, '""')}"`;
        const csvContent = `url,jobId,about_the_job\n${escapeCsv(data.url)},${escapeCsv(data.jobId)},${escapeCsv(data.aboutJobText)}`;
        

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        

        chrome.downloads.download({
          url: url,
          filename: `${data.jobId}.csv`,
          saveAs: false 
        }, (downloadId) => {
          if (chrome.runtime.lastError) {
            status.textContent = " Download failed.";
            console.error(chrome.runtime.lastError);
          } else {
            status.textContent = `Saved ${data.jobId}.csv!`;
            status.style.color = "green";
          }
          btn.disabled = false;
        });
      }
    } else {
      status.textContent = "Failed to extract data.";
      btn.disabled = false;
    }
  } catch (error) {
    status.textContent = "Error: " + error.message;
    status.style.color = "red";
    btn.disabled = false;
  }
});


function extractJobData() {
  const urlParams = new URLSearchParams(window.location.search);
  let jobId = urlParams.get('currentJobId');
  

  if (!jobId) {
    const pathMatch = window.location.pathname.match(/\/jobs\/view\/(\d+)/);
    jobId = pathMatch ? pathMatch[1] : 'unknown_job';
  }

  let aboutJobText = "Not found";
  const selectors = [
    '[data-testid="expandable-text-box"]',
    '.jobs-description-content__text',
    '.description__text',
    '.jobs-box__html-content'
  ];
  
  let found = false;
  for (const selector of selectors) {
    const el = document.querySelector(selector);
    if (el) {
      aboutJobText = el.innerText;
      found = true;
      break;
    }
  }
  

  if (!found) {
    const headings = Array.from(document.querySelectorAll('h2, h3'));
    const aboutHeading = headings.find(h => 
      h.textContent.trim().toLowerCase().includes('about the job') || 
      h.textContent.trim().toLowerCase().includes('about the role')
    );
    if (aboutHeading) {
      let container = aboutHeading.closest('section') || aboutHeading.parentElement;
      aboutJobText = container.innerText;
    }
  }


  aboutJobText = aboutJobText.replace(/\n\s*\n/g, '\n\n').trim();

  if (jobId === 'unknown_job' && aboutJobText === 'Not found') {
    return { error: "Not on a valid LinkedIn job page." };
  }


  const cleanUrl = `https://www.linkedin.com/jobs/view/${jobId}/`;

  return { url: cleanUrl, jobId, aboutJobText };
}