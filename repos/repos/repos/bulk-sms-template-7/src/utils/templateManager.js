import { api } from './api';

export const updateTemplateData = async () => {
  try {
    // Use the api utility to avoid hardcoding the base URL
    const response = await api.get('/reseller-template');

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const template = await response.json();
    
    // Update document title if resellerName exists
    if (template.resellerName) {
      document.title = template.resellerName;
    }
    
    // Update favicon if provided (assuming it would be added to the template response later)
    if (template.logo) {
      const favicon = document.querySelector('link[rel="icon"]');
      if (favicon) {
        favicon.href = template.logo;
      }
    }
    
    // Store template data in localStorage
    localStorage.setItem('resellerTemplate', JSON.stringify(template));
    
    return template;
  } catch (error) {
    console.error('Failed to update template data:', error);
    throw error;
  }
};