import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { Layout } from 'antd';
import Sidebar from './Sidebar';
import Header from './Header';

const { Content } = Layout;

/**
 * Breakpoint (px) dưới đó sidebar tự động collapse — tablet range 768–1023px.
 * Ant Design dùng "lg" = 992px, nhưng spec yêu cầu collapse từ tablet (< 1024px).
 */
const TABLET_BREAKPOINT = 1024;

/**
 * AppLayout — layout chính bọc toàn bộ trang sau khi đăng nhập.
 *
 * Cấu trúc:
 *   <Layout>
 *     <Sidebar collapsed={collapsed} onCollapse={setCollapsed} />
 *     <Layout>
 *       <Header />
 *       <Content>
 *         <Outlet />   ← trang con render tại đây
 *       </Content>
 *     </Layout>
 *   </Layout>
 *
 * Responsive:
 * - Desktop (≥ 1024px): sidebar mở rộng (collapsed = false)
 * - Tablet (768px–1023px): sidebar tự động collapse (collapsed = true)
 * - Lắng nghe window resize để cập nhật trạng thái collapse
 *
 * Yêu cầu: 8.1 (navigation sau đăng nhập), 8.7 (responsive layout)
 */
const AppLayout = () => {
  const [collapsed, setCollapsed] = useState(
    () => window.innerWidth < TABLET_BREAKPOINT
  );

  useEffect(() => {
    const handleResize = () => {
      setCollapsed(window.innerWidth < TABLET_BREAKPOINT);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <Layout style={{ minHeight: '100vh' }}>
      {/* Sidebar điều hướng theo role */}
      <Sidebar collapsed={collapsed} onCollapse={setCollapsed} />

      {/* Phần nội dung chính: Header + Content */}
      <Layout>
        {/* Header: tên user, role badge, nút đăng xuất */}
        <Header />

        {/* Content: render trang con theo route hiện tại */}
        <Content
          className="app-main-content"
          style={{
            margin: '24px 16px',
            padding: 24,
            minHeight: 280,
            background: '#fff',
            borderRadius: 8,
            overflow: 'auto',
          }}
        >
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default AppLayout;
