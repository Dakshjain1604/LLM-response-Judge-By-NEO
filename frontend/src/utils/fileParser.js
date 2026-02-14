export const parseCSV = (content) => {
  const lines = content.trim().split('\n');
  if (lines.length < 2) {
    throw new Error('CSV must have at least a header row and one data row');
  }

  const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
  
  const questionIdx = headers.findIndex(h => h.includes('question'));
  const responseIdx = headers.findIndex(h => h.includes('response'));
  const categoryIdx = headers.findIndex(h => h.includes('category'));

  if (questionIdx === -1 || responseIdx === -1) {
    throw new Error('CSV must contain "question" and "response" columns');
  }

  const data = [];
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map(v => v.trim());
    if (values.length >= 2) {
      data.push({
        question: values[questionIdx],
        response: values[responseIdx],
        category: categoryIdx !== -1 ? values[categoryIdx] : null,
      });
    }
  }

  return data;
};

export const parseJSON = (content) => {
  try {
    const data = JSON.parse(content);
    
    if (!Array.isArray(data)) {
      throw new Error('JSON must be an array of objects');
    }

    return data.map(item => ({
      question: item.question || '',
      response: item.response || '',
      category: item.category || null,
    }));
  } catch (error) {
    throw new Error(`Invalid JSON: ${error.message}`);
  }
};

export const parseFile = async (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const content = e.target.result;
        let data;

        if (file.name.endsWith('.csv')) {
          data = parseCSV(content);
        } else if (file.name.endsWith('.json')) {
          data = parseJSON(content);
        } else {
          throw new Error('Unsupported file format. Please upload CSV or JSON');
        }

        resolve(data);
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
};

export const validateResponses = (responses) => {
  const errors = [];

  responses.forEach((resp, idx) => {
    if (!resp.question || resp.question.trim().length === 0) {
      errors.push(`Row ${idx + 1}: Missing question`);
    }
    if (!resp.response || resp.response.trim().length === 0) {
      errors.push(`Row ${idx + 1}: Missing response`);
    }
  });

  return errors;
};