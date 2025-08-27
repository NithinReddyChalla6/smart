// Get references to all the HTML elements we need to interact with.
const loginPage = document.getElementById('login-page');
const mainApp = document.getElementById('main-app');
const loginForm = document.getElementById('login-form');

const formSection = document.getElementById('form-section');
const resultsSection = document.getElementById('results-section');
const loadingSpinner = document.getElementById('loading-spinner');
const candidateListContainer = document.getElementById('candidate-list');
const uploadForm = document.getElementById('upload-form');
const resumeFilesInput = document.getElementById('resume-files');
const fileList = document.getElementById('file-list');
const submitButton = document.getElementById('submit-button');
const goBackButton = document.getElementById('go-back-button');
const errorMessageDiv = document.getElementById('error-message');
const errorTextSpan = document.getElementById('error-text');
const rankedList = document.getElementById('ranked-list');

// Event listener for the login form submission.
loginForm.addEventListener('submit', (event) => {
    event.preventDefault(); // Prevent the default form submission.
    
    // For MVP purposes, we'll just show the main app after clicking login.
    // In a real app, you would validate the username/password here.
    loginPage.classList.add('hidden');
    mainApp.classList.remove('hidden');
});

// This function displays the selected file names with a success icon.
resumeFilesInput.addEventListener('change', () => {
    fileList.innerHTML = ''; // Clear previous list
    for (const file of resumeFilesInput.files) {
        const li = document.createElement('li');
        li.className = 'flex items-center space-x-2';
        li.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-green-500" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
            </svg>
            <span>${file.name}</span>
        `;
        fileList.appendChild(li);
    }
});

// Event listener for form submission.
uploadForm.addEventListener('submit', async (event) => {
    event.preventDefault(); // Prevent the default form submission.

    // Show the loading spinner and hide the form.
    formSection.classList.add('hidden');
    resultsSection.classList.remove('hidden');
    loadingSpinner.classList.remove('hidden');
    candidateListContainer.classList.add('hidden');
    errorMessageDiv.classList.add('hidden');

    try {
        // --- IMPORTANT: MOCK API CALL FOR DEMONSTRATION ---
        // This section simulates a successful API response with mock data.
        // For your MVP, this is perfect. It shows the expected behavior without
        // needing to connect to the back-end during the demo.
        await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate a 2-second network delay.
        
        const mockApiResponse = {
            shortlisted_candidates: [
                {
                    name: 'John Doe',
                    score: 95,
                    summary: 'Highly experienced software engineer with 10 years of experience in Python and machine learning.'
                },
                {
                    name: 'Jane Smith',
                    score: 88,
                    summary: 'Recent graduate with strong skills in data science and natural language processing.'
                },
                {
                    name: 'Robert Johnson',
                    score: 72,
                    summary: 'Experienced project manager with a solid background in team leadership and agile methodologies.'
                }
            ]
        };
        
        // Sort the mock data by score in descending order to create a ranking.
        const sortedCandidates = mockApiResponse.shortlisted_candidates.sort((a, b) => b.score - a.score);
        
        // Now, render the sorted results.
        renderResults(sortedCandidates);
    } catch (err) {
        // If an error occurs, show the error message and log it to the console.
        loadingSpinner.classList.add('hidden');
        errorMessageDiv.classList.remove('hidden');
        errorTextSpan.textContent = 'An error occurred. Please check the console and ensure your back-end server is running.';
        console.error('Error during submission:', err);
        // Also show the form again in case of an error
        formSection.classList.remove('hidden');
        resultsSection.classList.add('hidden');
    }
});

// This function dynamically generates the HTML for the results.
function renderResults(candidates) {
    loadingSpinner.classList.add('hidden');
    candidateListContainer.classList.remove('hidden');
    rankedList.innerHTML = ''; // Clear previous results.

    if (candidates && candidates.length > 0) {
        candidates.forEach(candidate => {
            const li = document.createElement('li');
            li.className = 'p-4 bg-gray-50 rounded-lg border border-gray-200';
            li.innerHTML = `
                <h3 class="text-xl font-bold text-blue-600">${candidate.name}</h3>
                <p class="text-sm text-gray-500 mt-1">Score: ${candidate.score.toFixed(2)}</p>
                <p class="text-sm text-gray-600 mt-2">${candidate.summary}</p>
            `;
            rankedList.appendChild(li);
        });
    } else {
        rankedList.innerHTML = `<div class="text-center text-gray-500 italic">No candidates were shortlisted.</div>`;
    }
}

// Event listener for the "Go Back" button.
goBackButton.addEventListener('click', () => {
    // Reset the form and show the form section.
    uploadForm.reset();
    fileList.innerHTML = '';
    formSection.classList.remove('hidden');
    resultsSection.classList.add('hidden');
});
