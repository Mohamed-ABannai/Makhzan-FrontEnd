import api from "./api";

export  async function addSupplier(formData) {

    try {

        const response = await api.post('/suppliers', formData)
        return response.data
    } catch (error) {

        return "error to Add supplier"

    }

}

export  async function getSuppliers() {

    try {

        const response = await api.get('/suppliers')
        return response.data
    } catch (error) {

        return "error to fetch Users"

    }

}

export  async function getSupplierById(id) {

    try {

        const response = await api.get(`/suppliers/${id}`)
        return response.data
    } catch (error) {

        return "error to get suppliers"

    }

}

export  async function updateSuppliers(id,formData) {

    try {

        const response = await api.put(`/suppliers/${id}`,formData)
        return response.data
    } catch (error) {

        return "error to customers User"

    }

}

export  async function deleteSupplier(id) {

    try {

        const response = await api.delete(`/suppliers/${id}`)
        return response.data
    } catch (error) {

        return "error to delete supplier"

    }

}