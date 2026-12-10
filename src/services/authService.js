
import api from './api'


async function signIn(formData){
    const response = await api.post('/auth/signin',formData)
    localStorage.setItem('token', response.data.accessToken);
    return response.data.user
}



function logout(){

    localStorage.removeItem("token");

}

export {
  signUp,
  signIn,
  logout
};
