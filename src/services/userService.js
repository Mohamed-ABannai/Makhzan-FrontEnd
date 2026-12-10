import api from "./api";

export  async function addStaff(formData) {

    try {

        const response = await api.post('/users', formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        })
        return response.data
    } catch (error) {

        return "error to Add Staff"

    }

}

export  async function getUsers() {

    try {

        const response = await api.get('/users')
        return response.data
    } catch (error) {

        return "error to fetch Users"

    }

}

export  async function getUserById(id) {

    try {

        const response = await api.get(`/users/${id}`)
        return response.data
    } catch (error) {

        return "error to get User"

    }

}

export  async function updateUser(id,formData) {

    try {

        const response = await api.put(`/users/${id}`,formData)
        return response.data
    } catch (error) {

        return "error to Update User"

    }

}

export  async function deleteUser(id) {

    try {

        const response = await api.delete(`/users/${id}`)
        return response.data
    } catch (error) {

        return "error to delete User"

    }

}