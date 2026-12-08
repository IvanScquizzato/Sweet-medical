import React, { useState } from 'react';
import { useNavigate, useLocation, Navigate } from 'react-router-dom';
import { Card, Form, Input, Button, Typography, Alert, Spin } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useAuth } from '../../hooks/useAuth.js';
import './Login.css';

const { Title, Paragraph } = Typography;

const Login = () => {
    const { login, isAuthenticated, isLoading } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [enviando, setEnviando] = useState(false);
    const [errorLogin, setErrorLogin] = useState(null);

    if (isLoading) {
        return (
            <div className="login-container">
                <Spin size="large" />
            </div>
        );
    }

    if (isAuthenticated) {
        return <Navigate to={location.state?.from?.pathname || '/'} replace />;
    }

    const onFinish = async ({ nombreUsuario, password }) => {
        setEnviando(true);
        setErrorLogin(null);
        try {
            await login(nombreUsuario, password);
            navigate(location.state?.from?.pathname || '/', { replace: true });
        } catch (error) {
            setErrorLogin(error.message || 'Credenciales inválidas');
        } finally {
            setEnviando(false);
        }
    };

    return (
        <div className="login-container">
            <Card className="login-card">
                <div className="login-logo">
                    <img src="/logo-sweet-medical.png" alt="Sweet Medical Logo" />
                </div>
                <Title level={3} style={{ textAlign: 'center', marginTop: 0 }}>
                    Iniciar sesión
                </Title>
                <Paragraph type="secondary" style={{ textAlign: 'center' }}>
                    Ingresá con tu usuario para gestionar tus turnos.
                </Paragraph>
                {errorLogin && (
                    <Alert
                        type="error"
                        message={errorLogin}
                        showIcon
                        style={{ marginBottom: 16 }}
                    />
                )}
                <Form name="login" layout="vertical" onFinish={onFinish} requiredMark={false}>
                    <Form.Item
                        label="Usuario"
                        name="nombreUsuario"
                        rules={[{ required: true, message: 'Ingresá tu nombre de usuario' }]}
                    >
                        <Input
                            prefix={<UserOutlined aria-hidden="true" />}
                            placeholder="Nombre de usuario"
                            autoComplete="username"
                        />
                    </Form.Item>
                    <Form.Item
                        label="Contraseña"
                        name="password"
                        rules={[{ required: true, message: 'Ingresá tu contraseña' }]}
                    >
                        <Input.Password
                            prefix={<LockOutlined aria-hidden="true" />}
                            placeholder="Contraseña"
                            autoComplete="current-password"
                        />
                    </Form.Item>
                    <Form.Item style={{ marginBottom: 0 }}>
                        <Button type="primary" htmlType="submit" block loading={enviando}>
                            Ingresar
                        </Button>
                    </Form.Item>
                </Form>
            </Card>
        </div>
    );
};

export default Login;
