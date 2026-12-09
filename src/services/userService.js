import api from "./api";

export default async function addStaff(formData) {

    try {

        const response = await api.post('/users', formData)
        return response.data
    } catch (error) {

        return "error to Add Staff"

    }

}

export default async function getUsers() {

    try {

        const response = await api.get('/users')
        return response.data
    } catch (error) {

        return "error to fetch Users"

    }

}

export default async function getUserById(id) {

    try {

        const response = await api.get(`/users/${id}`)
        return response.data
    } catch (error) {

        return "error to get User"

    }

}

export default async function updateUser(id,formData) {

    try {

        const response = await api.put(`/users/${id}`,formData)
        return response.data
    } catch (error) {

        return "error to Update User"

    }

}

export default async function deleteUser(id) {

    try {

        const response = await api.delete(`/users/${id}`)
        return response.data
    } catch (error) {

        return "error to delete User"

    }

}