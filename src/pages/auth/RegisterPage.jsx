import React, { useState } from 'react';
import { Form, Input, Button, Alert, Typography } from 'antd';
import {
  UserOutlined,
  LockOutlined,
  MailOutlined,
  PhoneOutlined,
  CheckCircleFilled,
  ArrowLeftOutlined,
} from '@ant-design/icons';
import { useNavigate, Link } from 'react-router-dom';
import * as authApi from '../../api/authApi';

const { Title, Text } = Typography;

const FEATURES = [
  'Quy trình đăng ký nhanh chóng',
  'Bảo mật thông tin tuyệt đối',
  'Hỗ trợ 24/7',
];

const RegisterPage = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleValuesChange = () => {
    if (errorMessage) setErrorMessage(null);
  };

  const onFinish = async (values) => {
    setLoading(true);
    setErrorMessage(null);
    try {
      await authApi.register({
        username: values.username,
        password: values.password,
        email: values.email,
        fullName: values.fullName,
        phone: values.phone,
      });
      setSuccess(true);
    } catch (error) {
      const status = error.response?.status;
      if (status === 409) {
        setErrorMessage(
          error.response?.data?.message || 'Tên đăng nhập hoặc email đã tồn tại'
        );
      } else if (status === 400) {
        setErrorMessage(
          error.response?.data?.message || 'Thông tin không hợp lệ, vui lòng kiểm tra lại'
        );
      } else {
        setErrorMessage('Đã xảy ra lỗi. Vui lòng thử lại sau.');
      }
    } finally {
      setLoading(false);
    }
  };

  const containerStyle = {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #6b73c1 0%, #9b59b6 50%, #8e44ad 100%)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '24px',
  };

  const cardStyle = {
    background: '#fff',
    borderRadius: 16,
    padding: '40px 36px 32px',
    width: '100%',
    maxWidth: 460,
    boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
  };

  const inputStyle = {
    borderRadius: 8,
    background: '#f5f6ff',
    border: '1px solid #e8e8f0',
  };

  // ── Success screen ─────────────────────────────────────────────────────────
  if (success) {
    return (
      <div style={containerStyle}>
        <div style={cardStyle}>
          <div style={{ textAlign: 'center' }}>
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #52c41a, #389e0d)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 20px',
              }}
            >
              <CheckCircleFilled style={{ fontSize: 36, color: '#fff' }} />
            </div>
            <Title level={3} style={{ margin: '0 0 8px', color: '#1a1a2e' }}>
              Đăng ký thành công!
            </Title>
            <Text type="secondary" style={{ fontSize: 14 }}>
              Tài khoản của bạn đã được tạo. Vui lòng đăng nhập để bắt đầu.
            </Text>
            <div style={{ marginTop: 28 }}>
              <Button
                type="primary"
                size="large"
                block
                onClick={() => navigate('/login')}
                style={{
                  borderRadius: 8,
                  height: 46,
                  fontWeight: 600,
                  fontSize: 15,
                  background: 'linear-gradient(90deg, #7c6fcd, #9b59b6)',
                  border: 'none',
                }}
              >
                Đăng nhập ngay
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Register form ──────────────────────────────────────────────────────────
  return (
    <div style={containerStyle}>
      <div style={cardStyle}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 56,
              height: 56,
              borderRadius: 14,
              background: 'linear-gradient(135deg, #7c6fcd, #9b59b6)',
              marginBottom: 16,
            }}
          >
            <span style={{ color: '#fff', fontWeight: 700, fontSize: 20, letterSpacing: 1 }}>LC</span>
          </div>
          <Title level={3} style={{ margin: 0, fontWeight: 700, color: '#1a1a2e' }}>
            Đăng ký tài khoản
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
          name="register"
          onFinish={onFinish}
          onValuesChange={handleValuesChange}
          layout="vertical"
          autoComplete="off"
        >
          <Form.Item
            name="fullName"
            label={<span style={{ fontWeight: 500, fontSize: 13 }}>Họ và tên</span>}
            rules={[
              { required: true, message: 'Vui lòng nhập họ và tên' },
              { max: 100, message: 'Họ tên không được vượt quá 100 ký tự' },
            ]}
            style={{ marginBottom: 14 }}
          >
            <Input
              prefix={<UserOutlined style={{ color: '#bfbfbf' }} />}
              placeholder="Nguyễn Văn A"
              size="large"
              style={inputStyle}
            />
          </Form.Item>

          <Form.Item
            name="username"
            label={<span style={{ fontWeight: 500, fontSize: 13 }}>Tên đăng nhập</span>}
            rules={[
              { required: true, message: 'Vui lòng nhập tên đăng nhập' },
              { min: 3, message: 'Tên đăng nhập phải từ 3 ký tự' },
              { max: 50, message: 'Tên đăng nhập không được quá 50 ký tự' },
              {
                pattern: /^[a-zA-Z0-9_]+$/,
                message: 'Chỉ được chứa chữ cái, số và dấu gạch dưới',
              },
            ]}
            style={{ marginBottom: 14 }}
          >
            <Input
              prefix={<UserOutlined style={{ color: '#bfbfbf' }} />}
              placeholder="nguyen_van_a"
              size="large"
              style={inputStyle}
            />
          </Form.Item>

          <Form.Item
            name="email"
            label={<span style={{ fontWeight: 500, fontSize: 13 }}>Email</span>}
            rules={[
              { required: true, message: 'Vui lòng nhập email' },
              { type: 'email', message: 'Email không hợp lệ' },
            ]}
            style={{ marginBottom: 14 }}
          >
            <Input
              prefix={<MailOutlined style={{ color: '#bfbfbf' }} />}
              placeholder="example@email.com"
              size="large"
              style={inputStyle}
            />
          </Form.Item>

          <Form.Item
            name="phone"
            label={<span style={{ fontWeight: 500, fontSize: 13 }}>Số điện thoại</span>}
            rules={[
              {
                pattern: /^(0|\+84)[0-9]{8,10}$/,
                message: 'Số điện thoại không hợp lệ (VD: 0901234567)',
              },
            ]}
            style={{ marginBottom: 14 }}
          >
            <Input
              prefix={<PhoneOutlined style={{ color: '#bfbfbf' }} />}
              placeholder="0901234567"
              size="large"
              style={inputStyle}
            />
          </Form.Item>

          <Form.Item
            name="password"
            label={<span style={{ fontWeight: 500, fontSize: 13 }}>Mật khẩu</span>}
            rules={[
              { required: true, message: 'Vui lòng nhập mật khẩu' },
              { min: 6, message: 'Mật khẩu phải từ 6 ký tự' },
            ]}
            style={{ marginBottom: 14 }}
          >
            <Input.Password
              prefix={<LockOutlined style={{ color: '#bfbfbf' }} />}
              placeholder="Ít nhất 6 ký tự"
              size="large"
              style={inputStyle}
            />
          </Form.Item>

          <Form.Item
            name="confirmPassword"
            label={<span style={{ fontWeight: 500, fontSize: 13 }}>Xác nhận mật khẩu</span>}
            dependencies={['password']}
            rules={[
              { required: true, message: 'Vui lòng xác nhận mật khẩu' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('password') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error('Mật khẩu xác nhận không khớp'));
                },
              }),
            ]}
            style={{ marginBottom: 20 }}
          >
            <Input.Password
              prefix={<LockOutlined style={{ color: '#bfbfbf' }} />}
              placeholder="Nhập lại mật khẩu"
              size="large"
              style={inputStyle}
            />
          </Form.Item>

          <Form.Item style={{ marginBottom: 14 }}>
            <Button
              type="primary"
              htmlType="submit"
              size="large"
              block
              loading={loading}
              style={{
                borderRadius: 8,
                height: 46,
                fontWeight: 600,
                fontSize: 15,
                background: 'linear-gradient(90deg, #7c6fcd, #9b59b6)',
                border: 'none',
                boxShadow: '0 4px 15px rgba(124,111,205,0.4)',
              }}
            >
              Đăng ký
            </Button>
          </Form.Item>
        </Form>

        {/* Back to login */}
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <Text style={{ fontSize: 13, color: '#555' }}>Đã có tài khoản? </Text>
          <Link to="/login" style={{ fontSize: 13, color: '#7c6fcd', fontWeight: 600 }}>
            Đăng nhập ngay
          </Link>
        </div>

        {/* Features */}
        <div
          style={{
            borderTop: '1px solid #f0f0f0',
            paddingTop: 20,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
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

export default RegisterPage;
