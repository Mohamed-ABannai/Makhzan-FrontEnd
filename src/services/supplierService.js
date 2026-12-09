import api from "./api";

export default async function addSupplier(formData) {

    try {

        const response = await api.post('/suppliers', formData)
        return response.data
    } catch (error) {

        return "error to Add supplier"

    }

}

export default async function getSuppliers() {

    try {

        const response = await api.get('/suppliers')
        return response.data
    } catch (error) {

        return "error to fetch Users"

    }

}

export default async function getSupplierById(id) {

    try {

        const response = await api.get(`/suppliers/${id}`)
        return response.data
    } catch (error) {

        return "error to get suppliers"

    }

}

export default async function updateSuppliers(id,formData) {

    try {

        const response = await api.put(`/suppliers/${id}`,formData)
        return response.data
    } catch (error) {

        return "error to customers User"

    }

}

export default async function deleteSupplier(id) {

    try {

        const response = await api.delete(`/suppliers/${id}`)
        return response.data
    } catch (error) {

        return "error to delete supplier"

    }

}