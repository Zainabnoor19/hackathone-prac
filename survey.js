import supabase from "./config.js";

// DOM Elements
const backToAdmin = document.getElementById('backToAdmin');
const logOut = document.getElementById('logOut');
const questionForm = document.getElementById('questionForm');
const questionType = document.getElementById('questionType');
const questionText = document.getElementById('questionText');
const multipleOptions = document.getElementById('multipleOptions');
const singleOptions = document.getElementById('singleOptions');
const optionsContainer = document.getElementById('optionsContainer');
const addOption = document.getElementById('addOption');
const correctAnswer = document.getElementById('correctAnswer');
const failResponse = document.getElementById('failResponse');
const questionPreview = document.getElementById('questionPreview');
const questionsList = document.getElementById('questionsList');
const reportsTable = document.getElementById('reportsTable');

// Edit Question Modal Elements
const editQuestionModal = new bootstrap.Modal(document.getElementById('editQuestionModal'));
const editQuestionForm = document.getElementById('editQuestionForm');
const editQuestionId = document.getElementById('editQuestionId');
const editQuestionType = document.getElementById('editQuestionType');
const editQuestionText = document.getElementById('editQuestionText');
const editMultipleOptions = document.getElementById('editMultipleOptions');
const editSingleOptions = document.getElementById('editSingleOptions');
const editOptionsContainer = document.getElementById('editOptionsContainer');
const editAddOption = document.getElementById('editAddOption');
const editCorrectAnswer = document.getElementById('editCorrectAnswer');
const editFailResponse = document.getElementById('editFailResponse');
const updateQuestionBtn = document.getElementById('updateQuestion');

// Check Admin Authentication
async function checkAdminAuth() {
    try {
        const { data: { user }, error } = await supabase.auth.getUser();
        
        if (error || !user) {
            window.location.href = 'logIn.html';
            return;
        }
        
        if (user.email !== "adminzainab@gmail.com") {
            window.location.href = 'home.html';
            return;
        }
    } catch (error) {
        console.error('Auth error:', error);
        window.location.href = 'logIn.html';
    }
}

// Initialize event listeners
function initializeEventListeners() {
    // Question type change
    questionType.addEventListener('change', handleQuestionTypeChange);
    
    // Add option button
    addOption.addEventListener('click', addOptionField);
    
    // Form submission
    questionForm.addEventListener('submit', handleQuestionSubmit);
    
    // Back to admin button
    backToAdmin.addEventListener('click', () => {
        window.location.href = 'admin.html';
    });
    
    // Logout button
    logOut.addEventListener('click', logOutUser);
    
    // Update question button
    updateQuestionBtn.addEventListener('click', handleUpdateQuestion);
    
    // Edit question type change
    editQuestionType.addEventListener('change', handleEditQuestionTypeChange);
    
    // Edit add option button
    editAddOption.addEventListener('click', addEditOptionField);
}

// Handle question type change
function handleQuestionTypeChange() {
    const type = questionType.value;
    
    // Hide all option sections
    multipleOptions.style.display = 'none';
    singleOptions.style.display = 'none';
    
    // Show relevant option section
    if (type === 'multiple') {
        multipleOptions.style.display = 'block';
        updatePreview();
    } else if (type === 'single') {
        singleOptions.style.display = 'block';
        updatePreview();
    } else if (type === 'data') {
        updatePreview();
    }
}

// Handle edit question type change
function handleEditQuestionTypeChange() {
    const type = editQuestionType.value;
    
    // Hide all option sections
    editMultipleOptions.style.display = 'none';
    editSingleOptions.style.display = 'none';
    
    // Show relevant option section
    if (type === 'multiple') {
        editMultipleOptions.style.display = 'block';
    } else if (type === 'single') {
        editSingleOptions.style.display = 'block';
    }
}

// Add option field for multiple choice
function addOptionField() {
    const optionCount = optionsContainer.children.length;
    const optionDiv = document.createElement('div');
    optionDiv.className = 'option-container input-group mb-2';
    optionDiv.innerHTML = `
        <input type="text" class="form-control" placeholder="Option text">
        <button type="button" class="btn btn-outline-danger remove-option">
            <i class="fas fa-times"></i>
        </button>
    `;
    optionsContainer.appendChild(optionDiv);
    
    // Add event listener to remove button
    optionDiv.querySelector('.remove-option').addEventListener('click', function() {
        optionDiv.remove();
        updateCorrectAnswerOptions();
        updatePreview();
    });
    
    // Add event listener to input for preview update
    optionDiv.querySelector('input').addEventListener('input', updatePreview);
    
    updateCorrectAnswerOptions();
    updatePreview();
}

// Add option field for edit multiple choice
function addEditOptionField() {
    const optionDiv = document.createElement('div');
    optionDiv.className = 'option-container input-group mb-2';
    optionDiv.innerHTML = `
        <input type="text" class="form-control" placeholder="Option text">
        <button type="button" class="btn btn-outline-danger remove-edit-option">
            <i class="fas fa-times"></i>
        </button>
    `;
    editOptionsContainer.appendChild(optionDiv);
    
    // Add event listener to remove button
    optionDiv.querySelector('.remove-edit-option').addEventListener('click', function() {
        optionDiv.remove();
        updateEditCorrectAnswerOptions();
    });
    
    updateEditCorrectAnswerOptions();
}

// Update correct answer options for multiple choice
function updateCorrectAnswerOptions() {
    const options = optionsContainer.querySelectorAll('input');
    correctAnswer.innerHTML = '';
    
    options.forEach((option, index) => {
        if (option.value.trim() !== '') {
            const optionElement = document.createElement('option');
            optionElement.value = option.value;
            optionElement.textContent = option.value;
            correctAnswer.appendChild(optionElement);
        }
    });
    
    if (correctAnswer.children.length === 0) {
        const placeholder = document.createElement('option');
        placeholder.textContent = 'Add options first';
        placeholder.disabled = true;
        correctAnswer.appendChild(placeholder);
    }
}

// Update edit correct answer options for multiple choice
function updateEditCorrectAnswerOptions() {
    const options = editOptionsContainer.querySelectorAll('input');
    editCorrectAnswer.innerHTML = '';
    
    options.forEach((option, index) => {
        if (option.value.trim() !== '') {
            const optionElement = document.createElement('option');
            optionElement.value = option.value;
            optionElement.textContent = option.value;
            editCorrectAnswer.appendChild(optionElement);
        }
    });
    
    if (editCorrectAnswer.children.length === 0) {
        const placeholder = document.createElement('option');
        placeholder.textContent = 'Add options first';
        placeholder.disabled = true;
        editCorrectAnswer.appendChild(placeholder);
    }
}

// Update question preview
function updatePreview() {
    const type = questionType.value;
    const text = questionText.value;
    
    if (!type) {
        questionPreview.innerHTML = '<p class="text-muted">Select a question type to see preview</p>';
        return;
    }
    
    let previewHTML = `<h6>${text || 'Question text will appear here'}</h6>`;
    
    if (type === 'multiple') {
        const options = optionsContainer.querySelectorAll('input');
        previewHTML += '<div class="mt-2">';
        options.forEach((option, index) => {
            if (option.value.trim() !== '') {
                previewHTML += `
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="previewOption" id="previewOption${index}">
                        <label class="form-check-label" for="previewOption${index}">
                            ${option.value}
                        </label>
                    </div>
                `;
            }
        });
        previewHTML += '</div>';
    } else if (type === 'single') {
        previewHTML += `
            <div class="mt-2">
                <div class="form-check">
                    <input class="form-check-input" type="radio" name="previewTrueFalse" id="previewTrue">
                    <label class="form-check-label" for="previewTrue">True</label>
                </div>
                <div class="form-check">
                    <input class="form-check-input" type="radio" name="previewTrueFalse" id="previewFalse">
                    <label class="form-check-label" for="previewFalse">False</label>
                </div>
            </div>
        `;
    } else if (type === 'data') {
        previewHTML += '<p class="text-info mt-2"><i class="fas fa-info-circle"></i> Information only - no answer required</p>';
    }
    
    questionPreview.innerHTML = previewHTML;
}

// Handle question form submission
async function handleQuestionSubmit(e) {
    e.preventDefault();
    
    const type = questionType.value;
    const text = questionText.value;
    const failResp = failResponse.value;
    
    if (!type || !text) {
        alert('Please fill in all required fields');
        return;
    }
    
    let correctAns = '';
    let options = [];
    
    if (type === 'multiple') {
        const optionInputs = optionsContainer.querySelectorAll('input');
        
        optionInputs.forEach(input => {
            if (input.value.trim() !== '') {
                options.push(input.value.trim());
            }
        });
        
        if (options.length < 2) {
            alert('Multiple choice questions need at least 2 options');
            return;
        }
        
        if (!correctAnswer.value) {
            alert('Please select a correct answer');
            return;
        }
        
        correctAns = correctAnswer.value;
        
    } else if (type === 'single') {
        const trueOption = document.getElementById('trueOption');
        const falseOption = document.getElementById('falseOption');
        
        if (!trueOption.checked && !falseOption.checked) {
            alert('Please select the correct answer');
            return;
        }
        
        correctAns = trueOption.checked ? 'true' : 'false';
        options = ['True', 'False'];
        
    } else if (type === 'data') {
        correctAns = '';
        options = [];
    }
    
    // Save to database
    try {
        const { data, error } = await supabase
            .from('survey_questions')
            .insert([
                {
                    type: type,
                    question: text,
                    options: options,
                    correct_answer: correctAns,
                    fail_response: failResp
                }
            ]);
            
        if (error) throw error;
        
        Swal.fire({
            title: "Question Added Successfully",
            theme: "dark",
            showConfirmButton: true,
            timer: 3000,
        });
        
        // Reset form
        questionForm.reset();
        optionsContainer.innerHTML = `
            <div class="option-container input-group mb-2">
                <input type="text" class="form-control" placeholder="Option text">
                <button type="button" class="btn btn-outline-danger remove-option">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;
        updateCorrectAnswerOptions();
        updatePreview();
        
        // Reload questions list
        loadQuestions();
        
    } catch (error) {
        console.error('Error adding question:', error);
        alert('Failed to add question: ' + error.message);
    }
}

// Load questions from database
async function loadQuestions() {
    try {
        const { data: questions, error } = await supabase
            .from('survey_questions')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;

        displayQuestions(questions);

    } catch (error) {
        console.error('Error loading questions:', error);
        questionsList.innerHTML = '<div class="alert alert-danger">Failed to load questions</div>';
    }
}

// Display questions in the UI - FIXED VERSION
function displayQuestions(questions) {
    questionsList.innerHTML = '';
    
    if (!questions || questions.length === 0) {
        questionsList.innerHTML = '<div class="alert alert-info">No questions found. Create some questions first.</div>';
        return;
    }

    questions.forEach(question => {
        const questionCard = document.createElement('div');
        questionCard.className = 'question-card';
        
        let optionsHTML = '';
        
        // FIX: Ensure options is always treated as array
        let optionsArray = question.options;
        if (typeof optionsArray === 'string') {
            try {
                optionsArray = JSON.parse(optionsArray);
            } catch (e) {
                optionsArray = [];
            }
        } else if (!Array.isArray(optionsArray)) {
            optionsArray = [];
        }
        
        if (question.type === 'multiple') {
            optionsHTML = '<ul>';
            optionsArray.forEach(option => {
                const isCorrect = option === question.correct_answer;
                optionsHTML += `<li class="${isCorrect ? 'correct-option' : ''}">${option} ${isCorrect ? ' (Correct)' : ''}</li>`;
            });
            optionsHTML += '</ul>';
        } else if (question.type === 'single') {
            optionsHTML = `<p>Correct Answer: <strong>${question.correct_answer === 'true' ? 'True' : 'False'}</strong></p>`;
        } else if (question.type === 'data') {
            optionsHTML = '<p><em>Information only - no correct answer</em></p>';
        }
        
        questionCard.innerHTML = `
            <div class="d-flex justify-content-between align-items-start">
                <div class="flex-grow-1">
                    <h5>${question.question}</h5>
                    <p><strong>Type:</strong> ${question.type}</p>
                    ${optionsHTML}
                    ${question.fail_response ? `<p><strong>Fail Response:</strong> ${question.fail_response}</p>` : ''}
                    <p class="text-muted"><small>Created: ${new Date(question.created_at).toLocaleString()}</small></p>
                </div>
                <div class="ms-3">
                    <button class="btn btn-warning btn-sm me-1 edit-question" data-id="${question.id}">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="btn btn-danger btn-sm delete-question" data-id="${question.id}">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            </div>
        `;
        questionsList.appendChild(questionCard);
    });
    
    // Add event listeners to edit and delete buttons
    document.querySelectorAll('.edit-question').forEach(button => {
        button.addEventListener('click', function() {
            editQuestion(this.getAttribute('data-id'));
        });
    });
    
    document.querySelectorAll('.delete-question').forEach(button => {
        button.addEventListener('click', function() {
            deleteQuestion(this.getAttribute('data-id'));
        });
    });
}

// Edit question - FIXED VERSION
async function editQuestion(questionId) {
    try {
        const { data: question, error } = await supabase
            .from('survey_questions')
            .select('*')
            .eq('id', questionId)
            .single();

        if (error) throw error;

        // Populate edit form
        editQuestionId.value = question.id;
        editQuestionType.value = question.type;
        editQuestionText.value = question.question;
        editFailResponse.value = question.fail_response || '';
        
        // FIX: Ensure options is always treated as array
        let optionsArray = question.options;
        if (typeof optionsArray === 'string') {
            try {
                optionsArray = JSON.parse(optionsArray);
            } catch (e) {
                optionsArray = [];
            }
        } else if (!Array.isArray(optionsArray)) {
            optionsArray = [];
        }
        
        // Handle options based on question type
        editOptionsContainer.innerHTML = '';
        
        if (question.type === 'multiple') {
            editMultipleOptions.style.display = 'block';
            editSingleOptions.style.display = 'none';
            
            optionsArray.forEach(option => {
                addEditOptionField();
                const lastInput = editOptionsContainer.lastElementChild.querySelector('input');
                lastInput.value = option;
            });
            
            updateEditCorrectAnswerOptions();
            editCorrectAnswer.value = question.correct_answer;
            
        } else if (question.type === 'single') {
            editMultipleOptions.style.display = 'none';
            editSingleOptions.style.display = 'block';
            
            if (question.correct_answer === 'true') {
                document.getElementById('editTrueOption').checked = true;
            } else {
                document.getElementById('editFalseOption').checked = true;
            }
        } else if (question.type === 'data') {
            editMultipleOptions.style.display = 'none';
            editSingleOptions.style.display = 'none';
        }
        
        editQuestionModal.show();

    } catch (error) {
        console.error('Error loading question:', error);
        alert("Could not load question data: " + error.message);
    }
}

// Handle update question
async function handleUpdateQuestion() {
    const questionId = editQuestionId.value;
    const type = editQuestionType.value;
    const text = editQuestionText.value;
    const failResp = editFailResponse.value;
    
    if (!type || !text) {
        alert('Please fill in all required fields');
        return;
    }
    
    let correctAns = '';
    let options = [];
    
    if (type === 'multiple') {
        const optionInputs = editOptionsContainer.querySelectorAll('input');
        
        optionInputs.forEach(input => {
            if (input.value.trim() !== '') {
                options.push(input.value.trim());
            }
        });
        
        if (options.length < 2) {
            alert('Multiple choice questions need at least 2 options');
            return;
        }
        
        if (!editCorrectAnswer.value) {
            alert('Please select a correct answer');
            return;
        }
        
        correctAns = editCorrectAnswer.value;
        
    } else if (type === 'single') {
        const trueOption = document.getElementById('editTrueOption');
        const falseOption = document.getElementById('editFalseOption');
        
        if (!trueOption.checked && !falseOption.checked) {
            alert('Please select the correct answer');
            return;
        }
        
        correctAns = trueOption.checked ? 'true' : 'false';
        options = ['True', 'False'];
        
    } else if (type === 'data') {
        correctAns = '';
        options = [];
    }
    
    try {
        const { error } = await supabase
            .from('survey_questions')
            .update({ 
                type: type,
                question: text,
                options: options,
                correct_answer: correctAns,
                fail_response: failResp
            })
            .eq('id', questionId);

        if (error) throw error;

        Swal.fire({
            title: "Question Updated Successfully",
            theme: "dark",
            showConfirmButton: true,
            timer: 3000,
        });
        
        editQuestionModal.hide();
        loadQuestions();

    } catch (error) {
        console.error('Error updating question:', error);
        alert("Could not update question: " + error.message);
    }
}

// Delete question
async function deleteQuestion(questionId) {
    if (!confirm("Are you sure you want to delete this question?")) {
        return;
    }

    try {
        const { error } = await supabase
            .from('survey_questions')
            .delete()
            .eq('id', questionId);

        if (error) throw error;

        Swal.fire({
            title: "Question Deleted Successfully",
            theme: "dark",
            showConfirmButton: true,
            timer: 3000,
        });
        
        loadQuestions();

    } catch (error) {
        console.error('Error deleting question:', error);
        alert("Could not delete question: " + error.message);
    }
}

// Load survey reports
async function loadSurveyReports() {
    try {
        // This would typically come from a survey_responses table
        // For now, we'll create some mock data
        const mockReports = [
            { user: 'John Doe', date: '2023-11-15', score: '8/10' },
            { user: 'Jane Smith', date: '2023-11-14', score: '6/10' },
            { user: 'Bob Johnson', date: '2023-11-13', score: '9/10' },
            { user: 'Alice Brown', date: '2023-11-12', score: '7/10' },
        ];
        
        displaySurveyReports(mockReports);

    } catch (error) {
        console.error('Error loading reports:', error);
        reportsTable.innerHTML = '<tr><td colspan="4" class="text-center">Failed to load reports</td></tr>';
    }
}

// Display survey reports
function displaySurveyReports(reports) {
    reportsTable.innerHTML = '';
    
    if (!reports || reports.length === 0) {
        reportsTable.innerHTML = '<tr><td colspan="4" class="text-center">No survey reports available</td></tr>';
        return;
    }

    reports.forEach(report => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${report.user}</td>
            <td>${report.date}</td>
            <td>${report.score}</td>
            <td>
                <button class="btn btn-sm btn-outline-primary view-report">
                    <i class="fas fa-eye"></i> View
                </button>
            </td>
        `;
        reportsTable.appendChild(row);
    });
}

// Logout Function
async function logOutUser(e) {
    e.preventDefault();
    try {
        const { error } = await supabase.auth.signOut();
        if (error) {
            console.log(error);
        } else {
            Swal.fire({
                title: "Log Out Successfully",
                theme: "dark",
                showConfirmButton: true,
                timer: 3000,
            }).then(() => {
                location.href = "logIn.html";
            });
        }
    } catch (err) {
        console.log(err);
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', async function() {
    await checkAdminAuth();
    initializeEventListeners();
    
    // Add event listener to question text for preview update
    questionText.addEventListener('input', updatePreview);
    
    // Add event listener to correct answer for preview update
    correctAnswer.addEventListener('change', updatePreview);
    
    // Add event listener to true/false options for preview update
    document.getElementById('trueOption').addEventListener('change', updatePreview);
    document.getElementById('falseOption').addEventListener('change', updatePreview);
    
    // Load initial data
    loadQuestions();
    loadSurveyReports();
    
    // Add initial option field
    addOptionField();
});