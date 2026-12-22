import React from 'react';
import { Button, Result } from 'antd';
import { useNavigate } from 'react-router-dom';

/**
 * NotFoundPage — trang 404 khi route không tồn tại.
 */
const NotFoundPage = () => {
  const navigate = useNavigate();

  return (
    <Result
      status="404"
      title="404"
      subTitle="Xin lỗi, trang bạn truy cập không tồn tại."
      extra={
        <Button type="primary" onClick={() => navigate('/')}>
          Quay lại trang chủ
        </Button>
      }
    />
  );
};

export default NotFoundPage;
