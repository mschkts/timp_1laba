import React, { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
      // Создаём демо-пользователя, если его нет
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const demoExists = users.find(u => u.email === 'demo@test.com');
    
    if (!demoExists) {
      users.push({
        id: 1,
        name: 'Демо Пользователь',
        email: 'demo@test.com',
        password: '1234'
      });
      localStorage.setItem('users', JSON.stringify(users));
    }
    
    // Проверяем, есть ли сохранённый пользователь
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  // Регистрация
  const register = (name, email, password) => {
    // Проверка длины пароля
    if (password.length < 4) {
      return { success: false, error: 'Пароль должен быть не менее 4 символов' };
    }

    // Проверка, существует ли уже пользователь с таким email
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const userExists = users.find(u => u.email === email);
    
    if (userExists) {
      return { success: false, error: 'Пользователь с таким email уже существует' };
    }

    // Создаём нового пользователя
    const newUser = {
      id: Date.now(),
      name,
      email,
      password
    };

    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));

    // Автоматически входим после регистрации
    const { password: _, ...userWithoutPassword } = newUser;
    localStorage.setItem('user', JSON.stringify(userWithoutPassword));
    setUser(userWithoutPassword);

    return { success: true };
  };

  // Вход
  const login = (email, password) => {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const foundUser = users.find(u => u.email === email);

    if (!foundUser) {
      return { success: false, error: 'Пользователь не найден' };
    }

    if (foundUser.password !== password) {
      return { success: false, error: 'Неверный пароль' };
    }

    // Убираем пароль из объекта перед сохранением
    const { password: _, ...userWithoutPassword } = foundUser;
    localStorage.setItem('user', JSON.stringify(userWithoutPassword));
    setUser(userWithoutPassword);

    return { success: true };
  };

  // Выход
  const logout = () => {
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
