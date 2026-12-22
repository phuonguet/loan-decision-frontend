import React, { useState, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Layout, Menu } from 'antd';
import {
  DashboardOutlined,
  FileTextOutlined,
  PlusOutlined,
  CheckSquareOutlined,
  BarChartOutlined,
} from '@ant-design/icons';
import useAuth from '../../hooks/useAuth';
import { ROLES } from '../../utils/constants';

const { Sider } = Layout;

/**
 * Sidebar — menu điều hướng theo role người dùng.
 *
 * - CUSTOMER (3 items):       Dashboard, Đơn vay của tôi, Tạo đơn mới
 * - CREDIT_OFFICER (2 items): Dashboard, Danh sách đơn vay
 * - MANAGER (4 items):        Dashboard, Danh sách đơn vay, Phê duyệt, Báo cáo
 *
 * Highlight item active theo route hiện tại (useLocation).
 * Hỗ trợ collapse trên tablet (collapsed state quản lý nội bộ).
 *
 * @param {{ collapsed?: boolean, onCollapse?: (collapsed: boolean) => void }} props
 */
const Sidebar = ({ collapsed, onCollapse }) => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // Quản lý collapsed state nội bộ nếu không được truyền từ ngoài
  const [internalCollapsed, setInternalCollapsed] = useState(false);

  const isCollapsed = collapsed !== undefined ? collapsed : internalCollapsed;

  const handleCollapse = (value) => {
    if (onCollapse) {
      onCollapse(value);
    } else {
      setInternalCollapsed(value);
    }
  };

  /**
   * Xây dựng danh sách menu items theo role.
   * Memoized để tránh tính toán lại khi re-render không liên quan.
   */
  const menuItems = useMemo(() => {
    const role = user?.role;

    if (role === ROLES.CUSTOMER) {
      return [
        {
          key: '/customer/dashboard',
          icon: <DashboardOutlined />,
          label: 'Dashboard',
        },
        {
          key: '/customer/dashboard',
          icon: <FileTextOutlined />,
          label: 'Đơn vay của tôi',
        },
        {
          key: '/loans/new',
          icon: <PlusOutlined />,
          label: 'Tạo đơn mới',
        },
      ];
    }

    if (role === ROLES.CREDIT_OFFICER) {
      return [
        {
          key: '/officer/dashboard',
          icon: <DashboardOutlined />,
          label: 'Dashboard',
        },
        {
          key: '/officer/dashboard',
          icon: <FileTextOutlined />,
          label: 'Danh sách đơn vay',
        },
      ];
    }

    if (role === ROLES.MANAGER) {
      return [
        {
          key: '/manager/dashboard',
          icon: <DashboardOutlined />,
          label: 'Dashboard',
        },
        {
          key: '/manager/dashboard',
          icon: <FileTextOutlined />,
          label: 'Danh sách đơn vay',
        },
        {
          key: '/manager/dashboard',
          icon: <CheckSquareOutlined />,
          label: 'Phê duyệt',
        },
        {
          key: '/reports',
          icon: <BarChartOutlined />,
          label: 'Báo cáo',
        },
      ];
    }

    return [];
  }, [user?.role]);

  /**
   * Xác định selectedKeys dựa trên pathname hiện tại.
   * Ưu tiên match chính xác, fallback về prefix match dài nhất.
   */
  const selectedKeys = useMemo(() => {
    const pathname = location.pathname;

    // Tìm key khớp chính xác trước
    const exactMatch = menuItems.find((item) => item.key === pathname);
    if (exactMatch) return [exactMatch.key];

    // Fallback: tìm key là prefix của pathname (ví dụ /loans match /loans/123)
    // Sắp xếp theo độ dài giảm dần để ưu tiên match dài nhất
    const prefixMatches = menuItems
      .filter((item) => pathname.startsWith(item.key + '/') || pathname === item.key)
      .sort((a, b) => b.key.length - a.key.length);

    if (prefixMatches.length > 0) return [prefixMatches[0].key];

    return [];
  }, [location.pathname, menuItems]);

  const handleMenuClick = ({ key }) => {
    navigate(key);
  };

  return (
    <Sider
      collapsible
      collapsed={isCollapsed}
      onCollapse={handleCollapse}
      breakpoint="xl"
      collapsedWidth={64}
      width={220}
      style={{
        overflow: 'auto',
        height: '100vh',
        position: 'sticky',
        top: 0,
        left: 0,
        flexShrink: 0,
      }}
    >
      {/* Logo / Brand */}
      <div
        style={{
          height: 64,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#fff',
          fontSize: isCollapsed ? 14 : 16,
          fontWeight: 700,
          padding: '0 16px',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          borderBottom: '1px solid rgba(255,255,255,0.1)',
        }}
      >
        {isCollapsed ? 'LC' : 'Loan Credit'}
      </div>

      <Menu
        theme="dark"
        mode="inline"
        selectedKeys={selectedKeys}
        items={menuItems}
        onClick={handleMenuClick}
      />
    </Sider>
  );
};

export default Sidebar;
