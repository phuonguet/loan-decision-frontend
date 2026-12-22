import React, { useState } from 'react';
import { Form, Input, Button, Alert, Checkbox, Typography } from 'antd';
import { CheckCircleFilled } from '@ant-design/icons';
import { useNavigate, Link } from 'react-router-dom';
import * as authApi from '../../api/authApi';
import useAuth from '../../hooks/useAuth';

const { Title, Text } = Typography;

const FEATURES = [
  'Quy trình phê duyệt nhanh chóng',
  'Bảo mật thông tin tuyệt đối',
  'Hỗ trợ 24/7',
];

const LoginPage = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  const { login } = useAuth();
  const navigate = useNavigate();

  const username = Form.useWatch('username', form);
  const password = Form.useWatch('password', form);
  const isButtonDisabled = !username || !password;

  const handleValuesChange = () => {
    if (errorMessage) setErrorMessage(null);
  };

  const onFinish = async (values) => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const response = await authApi.login(values.username, values.password);
      const { token, ...user } = response.data;
      login(token, user);
      navigate('/dashboard');
    } catch (error) {
      if (error.response?.status === 401) {
        setErrorMessage('Tên đăng nhập hoặc mật khẩu không đúng');
      } else {
        setErrorMessage('Đã xảy ra lỗi. Vui lòng thử lại sau.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #6b73c1 0%, #9b59b6 50%, #8e44ad 100%)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '24px',
    }}>
      {/* Card */}
      <div style={{
        background: '#fff',
        borderRadius: 16,
        padding: '40px 36px 32px',
        width: '100%',
        maxWidth: 420,
        boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
      }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 56,
            height: 56,
            borderRadius: 14,
            background: 'linear-gradient(135deg, #7c6fcd, #9b59b6)',
            marginBottom: 16,
          }}>
            <span style={{ color: '#fff', fontWeight: 700, fontSize: 20, letterSpacing: 1 }}>LC</span>
          </div>
          <Title level={3} style={{ margin: 0, fontWeight: 700, color: '#1a1a2e' }}>
            Đăng nhập
          </Title>
          <Text type="secondary" style={{ fontSize: 13 }}>
            Hệ thống ra quyết định cho vay tín dụng
          </Text>
        </div>

        {/* Error */}
        {errorMessage && (
          <Alert
            message={errorMessage}
            type="error"
            showIcon
            style={{ marginBottom: 16, borderRadius: 8 }}
            closable
            onClose={() => setErrorMessage(null)}
          />
        )}

        {/* Form */}
        <Form
          form={form}
          name="login"
          onFinish={onFinish}
          onValuesChange={handleValuesChange}
          layout="vertical"
          autoComplete="off"
        >
          <Form.Item
            name="username"
            label={<span style={{ fontWeight: 500, fontSize: 13 }}>Tên đăng nhập</span>}
            rules={[{ required: true, message: 'Vui lòng nhập tên đăng nhập' }]}
            style={{ marginBottom: 16 }}
          >
            <Input
              placeholder="Nhập tên đăng nhập"
              size="large"
              style={{
                borderRadius: 8,
                background: '#f5f6ff',
                border: '1px solid #e8e8f0',
              }}
            />
          </Form.Item>

          <Form.Item
            name="password"
            label={<span style={{ fontWeight: 500, fontSize: 13 }}>Mật khẩu</span>}
            rules={[{ required: true, message: 'Vui lòng nhập mật khẩu' }]}
            style={{ marginBottom: 12 }}
          >
            <Input.Password
              placeholder="Nhập mật khẩu"
              size="large"
              style={{
                borderRadius: 8,
                background: '#f5f6ff',
                border: '1px solid #e8e8f0',
              }}
            />
          </Form.Item>

          {/* Remember + Forgot */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <Checkbox style={{ fontSize: 13, color: '#555' }}>Ghi nhớ đăng nhập</Checkbox>
            <a href="#" style={{ fontSize: 13, color: '#7c6fcd' }}>Quên mật khẩu?</a>
          </div>

          {/* Submit */}
          <Form.Item style={{ marginBottom: 16 }}>
            <Button
              type="primary"
              htmlType="submit"
              size="large"
              block
              disabled={isButtonDisabled}
              loading={loading}
              style={{
                borderRadius: 8,
                height: 46,
                fontWeight: 600,
                fontSize: 15,
                background: isButtonDisabled
                  ? undefined
                  : 'linear-gradient(90deg, #7c6fcd, #9b59b6)',
                border: 'none',
                boxShadow: isButtonDisabled ? 'none' : '0 4px 15px rgba(124,111,205,0.4)',
              }}
            >
              Đăng nhập
            </Button>
          </Form.Item>
        </Form>

        {/* Divider */}
        <div style={{ textAlign: 'center', marginBottom: 16 }}>
          <Text type="secondary" style={{ fontSize: 12 }}>hoặc</Text>
        </div>

        {/* Register */}
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <Text style={{ fontSize: 13, color: '#555' }}>Chưa có tài khoản? </Text>
          <Link to="/register" style={{ fontSize: 13, color: '#7c6fcd', fontWeight: 600 }}>Đăng ký ngay</Link>
        </div>

        {/* Features */}
        <div style={{
          borderTop: '1px solid #f0f0f0',
          paddingTop: 20,
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
        }}>
          {FEATURES.map((feature) => (
            <div key={feature} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <CheckCircleFilled style={{ color: '#52c41a', fontSize: 14 }} />
              <Text style={{ fontSize: 13, color: '#666' }}>{feature}</Text>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
