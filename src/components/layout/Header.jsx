import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout, Tag, Button, Space, Typography } from 'antd';
import { LogoutOutlined, UserOutlined } from '@ant-design/icons';
import useAuth from '../../hooks/useAuth';
import { ROLES } from '../../utils/constants';

const { Header: AntHeader } = Layout;
const { Text } = Typography;

/**
 * Màu sắc và nhãn hiển thị cho từng role.
 */
const ROLE_CONFIG = {
  [ROLES.CUSTOMER]: { color: 'blue', label: 'Khách hàng' },
  [ROLES.CREDIT_OFFICER]: { color: 'geekblue', label: 'Nhân viên tín dụng' },
  [ROLES.MANAGER]: { color: 'purple', label: 'Quản lý' },
};

/**
 * Header — thanh tiêu đề hiển thị tên người dùng, role badge và nút đăng xuất.
 *
 * - Hiển thị fullName (hoặc username nếu không có fullName) của người dùng hiện tại.
 * - Hiển thị role badge dùng Ant Design `Tag` với màu sắc theo role.
 * - Nút đăng xuất gọi AuthContext.logout() và điều hướng về /login.
 *
 * Yêu cầu: 8.2 (hiển thị tên và vai trò), 1.6 (đăng xuất xóa token + redirect)
 */
const Header = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const roleConfig = user?.role ? ROLE_CONFIG[user.role] : null;
  const displayName = user?.fullName || user?.username || '';

  return (
    <AntHeader
      style={{
        background: '#fff',
        padding: '0 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-end',
        boxShadow: '0 1px 4px rgba(0, 21, 41, 0.08)',
        position: 'sticky',
        top: 0,
        zIndex: 10,
      }}
    >
      <Space size="middle" align="center">
        {/* Tên người dùng */}
        <Space size="small" align="center">
          <UserOutlined style={{ color: '#595959' }} />
          <Text strong style={{ fontSize: 14 }}>
            {displayName}
          </Text>
        </Space>

        {/* Role badge */}
        {roleConfig && (
          <Tag color={roleConfig.color} style={{ margin: 0 }}>
            {roleConfig.label}
          </Tag>
        )}

        {/* Nút đăng xuất */}
        <Button
          type="text"
          icon={<LogoutOutlined />}
          onClick={handleLogout}
          danger
        >
          Đăng xuất
        </Button>
      </Space>
    </AntHeader>
  );
};

export default Header;
