import axios from 'axios';

// Base URL for the API
const API_BASE_URL = 'http://192.168.1.20:5000/api';
const API_BASE_URL_FLASK = 'http://192.168.99.23:5050';

export const api = axios.create({
  baseURL: API_BASE_URL,
});

// ----------------------- AUTH APIs -----------------------


export const loginUser = async (form) => {
    const response = await api.post('/auth/login', form);
    return response.data;
};

export const registerUser = async (form) => {
    const response = await api.post('/auth/signup', form);
    return response.data;
};

// ----------------------- USER PROFILE APIs -----------------------

export const fetchUserProfile = async (userId, token) => {
  const response = await api.get(`/user/${userId}/profile`,
  {
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}` // Include the token in the Authorization header
    }
  });
  return response.data;
};

export const updateUserProfile = async (userId, data, token) => {
  console.log(userId, token)
  const response = await api.put(`/user/${userId}/profile`, data,
  {
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}` // Include the token in the Authorization header
    }
  });
  return response.data;
};

// ----------------------- CATEGORY APIs -----------------------

export const fetchCategory = async () => {
  const response = await api.get('/category/');
  return response.data;
}

// ----------------------- ITEM APIs -----------------------

export const fetchItems = async () => {
  const response = await api.get('/item/');
  return response.data;
}

export const fetchFeaturedItems = async () => {
  const response = await api.get('/item/featured');
  return response.data;
}

export const fetchItemById = async (itemId) => {
  const response = await api.get(`/item/${itemId}`);
  return response.data;
}

export const addItem = async (form, categoryId, features, images, token) => {
 try {
    const response = await api.post(`/item/`,
      {
        title: form.title,
        description: form.description,
        price: form.price,
        location: form.location,
        category: categoryId,
        features: features,
        images: images,
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` // Include the token in the Authorization header
        }
      }
    );
    
    return response.data;
  } catch (error) {
    console.error('API Error - Add Item:', error.response?.data || error.message);
    throw error;
  }
};

export const fetchUserItems = async (userId, token) => {
  if (!token) {
    throw new Error('Authentication token is required');
  }
  const response = await api.get(`/item/user/${userId}`,
    {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    }
  );
  return response.data;
}

export const deleteItem = async (itemId, token) => { 
  if (!token) {
    throw new Error('Authentication token is required');
  }
  const response = await api.delete(`/item/${itemId}`,
  {
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    }
  });
  return response.data;
}

export const updateItem = async (itemId, data, token) => {
  if (!token) {
    throw new Error('Authentication token is required');
  }
  const response = await api.put(`/item/${itemId}`, data,
  {
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    }
  });
  return response.data;
}

// ----------------------- CHAT APIs -----------------------

export const fetchChats = async (userId, token) => {
  const response = await api.get(`/chat/${userId}`,
  {
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}` // Include the token in the Authorization header
    }
  });
  return response.data;
};

export const fetchChatMessages = async (chatId, token) => {
  const response = await api.get(`/chat/messages/${chatId}`,
  {
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}` // Include the token in the Authorization header
    }
  });
  return response.data;
};

export const sendMessage = async (chatId, senderId, text, token) => {
  const response = await api.post(`/chat/messages/${chatId}`, { sender: senderId, text },
  {
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}` // Include the token in the Authorization header
    }
  });
  return response.data;
};

export const startChat = async (userId, ownerId, itemId, token) => {
  const response = await api.post('/chat/start', { userId, ownerId, itemId },
  {
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    }
  });
  return response.data;
};

// ----------------------- WISHLIST APIs -----------------------

export const addToWishlist = async (userId, itemId, token) => {
  const response = await api.post(
    "/wishlist",
    { userId, itemId },
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    },
  )
  return response.data
}

export const removeFromWishlist = async (userId, itemId, token) => {
  const response = await api.delete(`/wishlist/${userId}/${itemId}`, {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  })
  return response.data
}

export const fetchWishlist = async (userId, token) => {
  const response = await api.get(`/wishlist/${userId}`, {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  })
  return response.data
}

// ----------------------- CARD CHECK APIs -----------------------

export const checkCard = async (imageUri) => {
  // Prepare form data for file upload
  const formData = new FormData();
  // For Expo, the file type and name must be set explicitly
  formData.append('image', {
    uri: imageUri,
    name: 'cnic.jpg',
    type: 'image/jpeg',
  });

  // Use your server's accessible IP, not localhost
  const response = await axios.post(API_BASE_URL_FLASK + '/check_card', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

// ---------------------- Compare Face API ----------------------------

export const compareFace = async (cnicUri, photoUri) => {
  const formData = new FormData();
  formData.append('uploaded_img', {
    uri: cnicUri,
    name: 'cnic.jpg',
    type: 'image/jpeg',
  });
  formData.append('captured_img', {
    uri: photoUri,
    name: 'photo.jpg',
    type: 'image/jpeg',
  });

  const response = await axios.post(API_BASE_URL_FLASK + '/compare_faces', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};
