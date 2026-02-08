// Initialize default data structure
export const initializeData = () => {
    const defaultData = {
        clientes: [],
        sesiones: [],
        planes: [],
        peso_historial: [],
        usuarios: [
            {
                id: '1',
                email: 'nutricionista@test.com',
                password: 'demo123',
                nombre: 'Dr. Juan Pérez'
            }
        ],
        sesion_actual: null
    };

    // Check if data exists, if not initialize
    if (!localStorage.getItem('nutricionista_data')) {
        localStorage.setItem('nutricionista_data', JSON.stringify(defaultData));
    }

    return defaultData;
};

// Get all data
export const getData = () => {
    try {
        const data = localStorage.getItem('nutricionista_data');
        return data ? JSON.parse(data) : initializeData();
    } catch (error) {
        console.error('Error loading data:', error);
        return initializeData();
    }
};

// Save all data
export const saveData = (data) => {
    try {
        localStorage.setItem('nutricionista_data', JSON.stringify(data));
        return true;
    } catch (error) {
        console.error('Error saving data:', error);
        return false;
    }
};

// Get specific collection
export const getCollection = (collectionName) => {
    const data = getData();
    return data[collectionName] || [];
};

// Save specific collection
export const saveCollection = (collectionName, collection) => {
    const data = getData();
    data[collectionName] = collection;
    return saveData(data);
};

// Add item to collection
export const addToCollection = (collectionName, item) => {
    const collection = getCollection(collectionName);
    collection.push(item);
    return saveCollection(collectionName, collection);
};

// Update item in collection
export const updateInCollection = (collectionName, id, updatedItem) => {
    const collection = getCollection(collectionName);
    const index = collection.findIndex(item => item.id === id);
    if (index !== -1) {
        collection[index] = { ...collection[index], ...updatedItem };
        return saveCollection(collectionName, collection);
    }
    return false;
};

// Delete item from collection
export const deleteFromCollection = (collectionName, id) => {
    const collection = getCollection(collectionName);
    const filtered = collection.filter(item => item.id !== id);
    return saveCollection(collectionName, filtered);
};

// Clear all data
export const clearAllData = () => {
    localStorage.removeItem('nutricionista_data');
    return initializeData();
};

// Export data as JSON
export const exportData = () => {
    const data = getData();
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `nutricionista-backup-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
};

// Import data from JSON
export const importData = (jsonData) => {
    try {
        const data = typeof jsonData === 'string' ? JSON.parse(jsonData) : jsonData;
        return saveData(data);
    } catch (error) {
        console.error('Error importing data:', error);
        return false;
    }
};
