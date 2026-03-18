import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { register } from '../../features/auth/authSlice';
import { toast } from 'react-toastify';

const RegisterForm = ({ handleClose, editData }) => {
  const [formData, setFormData] = useState({
    fullName: editData ? editData.fullName : '',
    email: editData ? editData.email : '',
    password: '',
    confirmPassword: '',
    phoneNumber: editData ? editData.phoneNumber : '',
    address: editData ? editData.address : '',
    role: editData ? editData.role : 'customer'
  });
  
  const dispatch = useDispatch();
  const { user, isLoading, isError, isSuccess, message } = useSelector(state => state.auth);
  
  useEffect(() => {
    if (isError) {
      toast.error(message);
    }
    
    if (isSuccess) {
      toast.success(editData ? 'User updated successfully' : 'User registered successfully');
      handleClose();
    }
  }, [isError, isSuccess, message, handleClose, editData]);
  
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };
  
  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validate form
    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    
    // Check for receptionist attempting to create admin/receptionist
    if (user && user.role === 'receptionist' && 
        (formData.role === 'admin' || formData.role === 'receptionist')) {
      toast.error('Receptionists can only create customer and trainer accounts');
      return;
    }
    
    // Create userData object (remove confirmPassword)
    const { confirmPassword, ...userData } = formData;
    
    // If editing existing user, handle differently
    if (editData) {
      // This would call an updateUser action - we'll add this later
      console.log('Editing user:', userData);
      toast.info('Edit functionality will be implemented later');
      handleClose();
    } else {
      // Register new user
      dispatch(register(userData));
    }
  };
  
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700">Họ và tên</label>
        <input
          type="text"
          name="fullName"
          value={formData.fullName}
          onChange={handleChange}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border"
          required
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700">Email</label>
        <input
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border ${editData ? 'bg-gray-100' : ''}`}
          required
          disabled={editData}
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700">Mật khẩu</label>
        <input
          type="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border"
          required={!editData}
          minLength="6"
        />
        {editData && (
          <p className="text-xs text-gray-500 mt-1">Để trống nếu không muốn thay đổi mật khẩu</p>
        )}
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700">Xác nhận mật khẩu</label>
        <input
          type="password"
          name="confirmPassword"
          value={formData.confirmPassword}
          onChange={handleChange}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border"
          required={!editData}
          minLength="6"
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700">Số điện thoại</label>
        <input
          type="text"
          name="phoneNumber"
          value={formData.phoneNumber}
          onChange={handleChange}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border"
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700">Địa chỉ</label>
        <input
          type="text"
          name="address"
          value={formData.address}
          onChange={handleChange}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border"
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700">Vai trò</label>
        <select
          name="role"
          value={formData.role}
          onChange={handleChange}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border"
        >
          <option value="customer">Khách hàng</option>
          <option value="trainer">Huấn luyện viên</option>
          {user && user.role === 'admin' && (
            <>
              <option value="receptionist">Lễ tân</option>
              <option value="admin">Quản lý</option>
            </>
          )}
        </select>
      </div>
      
      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleClose}
          className="mr-3 px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
        >
          Hủy
        </button>
        <button
          type="submit"
          className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
          disabled={isLoading}
        >
          {isLoading ? 'Đang xử lý...' : editData ? 'Cập nhật' : 'Đăng ký'}
        </button>
      </div>
    </form>
  );
};

export default RegisterForm;