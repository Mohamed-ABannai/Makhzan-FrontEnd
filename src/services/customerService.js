import api from "./api";

export default async function addCustomer(formData) {

    try {

        const response = await api.post('/customers', formData)
        return response.data
    } catch (error) {

        return "error to Add Customer"

    }

}

export default async function getCustomers() {

    try {

        const response = await api.get('/customers')
        return response.data
    } catch (error) {

        return "error to fetch Users"

    }

}

export default async function getCustomerById(id) {

    try {

        const response = await api.get(`/customers/${id}`)
        return response.data
    } catch (error) {

        return "error to get User"

    }

}

export default async function updateCustomer(id,formData) {

    try {

        const response = await api.put(`/customers/${id}`,formData)
        return response.data
    } catch (error) {

        return "error to customers User"

    }

}

export default async function deleteCustomer(id) {

    try {

        const response = await api.delete(`/customers/${id}`)
        return response.data
    } catch (error) {

        return "error to delete customers"

    }

}