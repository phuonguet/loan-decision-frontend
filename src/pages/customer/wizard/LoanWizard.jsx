import React, { useState, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, notification, Space, Grid, Alert, Typography } from 'antd';
import { ArrowLeftOutlined, ArrowRightOutlined, SendOutlined } from '@ant-design/icons';
import * as loanApi from '../../../api/loanApi';
import Step1BasicInfo from './Step1BasicInfo';
import Step2Financial from './Step2Financial';
import Step3LoanInfo from './Step3LoanInfo';
import Step4Confirm from './Step4Confirm';

const { useBreakpoint } = Grid;
const { Text } = Typography;

const STEPS = [
  { title: 'Thông tin cơ bản', description: 'Họ tên, CMND, ngày sinh' },
  { title: 'Thông tin tài chính', description: 'Thu nhập, công việc' },
  { title: 'Tài liệu', description: 'Upload tài liệu' },
  { title: 'Xác nhận', description: 'Kiểm tra và gửi đơn' },
];

const INITIAL_FORM_DATA = {
  // Step 1
  applicantName: '',
  idNumber: '',
  dateOfBirth: null,
  gender: '',
  address: '',
  // Step 2
  employmentType: '',
  companyName: '',
  monthlyIncome: '',
  currentDebt: '',
  // Step 3
  loanAmount: '',
  loanTerm: '',
  loanPurpose: '',
  phone: '',
  email: '',
};

/**
 * LoanWizard — Multi-step loan application form.
 * Route: /loans/new (CUSTOMER only)
 *
 * Implements:
 * - Req 3.1: 4 sequential steps
 * - Req 3.2: Progress stepper
 * - Req 3.7: Validate before advancing
 * - Req 3.10: Back without losing data
 * - Req 3.11: createLoan then submitLoan on confirm
 * - Req 3.12: Success notification + redirect
 * - Req 3.13: Error notification with backend message
 * - Req 3.14: Loading state + disabled confirm button
 * - Req 10.4: Form data in component state across all steps
 * - Req 10.5: Confirmation dialog when navigating away at step > 0
 */
const LoanWizard = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState(INITIAL_FORM_DATA);
  const [submitting, setSubmitting] = useState(false);
  // pendingFiles — files được chọn ở Step3, upload sau khi có applicationId
  const [pendingFiles, setPendingFiles] = useState([]);

  const screens = useBreakpoint();

  // Step refs — each step component exposes a validateFields() method via ref
  const stepRef = useRef(null);

  // Navigation guard: warn before unload when user has started filling the form (step > 0)
  // Req 10.5
  React.useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (currentStep > 0) {
        e.preventDefault();
        e.returnValue = 'Bạn có dữ liệu chưa lưu. Bạn có chắc muốn rời khỏi trang này?';
        return e.returnValue;
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [currentStep]);

  // React Router v6 navigation guard using useBeforeUnload equivalent
  React.useEffect(() => {
    if (currentStep === 0) return;

    const handlePopState = (e) => {
      if (currentStep > 0) {
        const confirmed = window.confirm(
          'Bạn có dữ liệu chưa lưu. Bạn có chắc muốn rời khỏi trang này?'
        );
        if (!confirmed) {
          window.history.pushState(null, '', window.location.href);
        }
      }
    };

    window.history.pushState(null, '', window.location.href);
    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [currentStep]);

  const updateFormData = useCallback((partialData) => {
    setFormData((prev) => ({ ...prev, ...partialData }));
  }, []);

  const handlePendingFilesChange = useCallback((files) => {
    setPendingFiles(files);
  }, []);

  const handleNext = async () => {
    if (stepRef.current && typeof stepRef.current.validateFields === 'function') {
      try {
        const values = await stepRef.current.validateFields();
        updateFormData(values);
        setCurrentStep((prev) => prev + 1);
      } catch {
        // Validation failed — Ant Design Form will show inline errors
      }
    } else {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    setCurrentStep((prev) => prev - 1);
  };

  /**
   * Submit the loan application.
   * Req 3.11: call createLoan then submitLoan.
   * After creating, upload any pending files from Step3.
   */
  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const createResponse = await loanApi.createLoan(formData);
      const applicationId = createResponse.data?.id || createResponse.data?.applicationId;

      // Upload pending files (if any were selected in Step3)
      if (pendingFiles.length > 0) {
        await Promise.allSettled(
          pendingFiles.map(({ file, documentType }) =>
            loanApi.uploadLoanDocument(applicationId, file, documentType || 'OTHER')
          )
        );
      }

      await loanApi.submitLoan(applicationId);

      notification.success({
        message: 'Nộp đơn thành công',
        description: 'Đơn vay của bạn đã được gửi thành công. Chúng tôi sẽ xử lý trong thời gian sớm nhất.',
        duration: 5,
      });

      setCurrentStep(0);
      navigate('/customer/dashboard');
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        'Đã xảy ra lỗi khi gửi đơn vay. Vui lòng thử lại.';

      notification.error({
        message: 'Gửi đơn thất bại',
        description: message,
        duration: 8,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const renderStepContent = () => {
    const commonProps = {
      ref: stepRef,
      formData,
      onValuesChange: updateFormData,
    };

    switch (currentStep) {
      case 0:
        return <Step1BasicInfo {...commonProps} />;
      case 1:
        return <Step2Financial {...commonProps} />;
      case 2:
        return (
          <Step3LoanInfo
            {...commonProps}
            pendingFiles={pendingFiles}
            onFilesChange={handlePendingFilesChange}
          />
        );
      case 3:
        return (
          <Step4Confirm
            formData={formData}
            pendingFilesCount={pendingFiles.length}
            onSubmit={handleSubmit}
            submitting={submitting}
          />
        );
      default:
        return null;
    }
  };

  const isLastStep = currentStep === STEPS.length - 1;
  const isFirstStep = currentStep === 0;

  return (
    <div
      style={{
        background: '#f0f4ff',
        minHeight: '100vh',
        padding: '0',
      }}
    >
      {/* Mini header */}
      <div
        style={{
          background: '#fff',
          padding: '14px 32px',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
          marginBottom: 32,
        }}
      >
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: 8,
            background: 'linear-gradient(135deg, #7c6fcd, #9b59b6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontWeight: 700,
            fontSize: 14,
          }}
        >
          LC
        </div>
        <Text strong style={{ fontSize: 16, color: '#1a1a2e' }}>
          Đăng ký khoản vay
        </Text>
      </div>

      {/* Content */}
      <div style={{ maxWidth: 800, margin: '0 auto', padding: '0 16px 40px' }}>
        {/* Custom Stepper */}
        <div style={{ marginBottom: 32 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 0,
            }}
          >
            {STEPS.map((step, index) => {
              const isActive = index === currentStep;
              const isDone = index < currentStep;
              const isUpcoming = index > currentStep;

              return (
                <React.Fragment key={index}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: 100 }}>
                    <div
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: '50%',
                        background: isActive || isDone
                          ? 'linear-gradient(135deg, #7c6fcd, #9b59b6)'
                          : '#fff',
                        border: isUpcoming ? '2px solid #d9d9d9' : 'none',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: isActive || isDone ? '#fff' : '#bfbfbf',
                        fontWeight: 700,
                        fontSize: 14,
                        boxShadow: isActive ? '0 4px 12px rgba(124,111,205,0.4)' : 'none',
                        transition: 'all 0.3s',
                      }}
                    >
                      {isDone ? '✓' : index + 1}
                    </div>
                    <Text
                      style={{
                        fontSize: screens.xs ? 10 : 12,
                        marginTop: 6,
                        color: isActive ? '#7c6fcd' : isDone ? '#7c6fcd' : '#bfbfbf',
                        fontWeight: isActive ? 600 : 400,
                        textAlign: 'center',
                        maxWidth: 90,
                      }}
                    >
                      {step.title}
                    </Text>
                  </div>
                  {index < STEPS.length - 1 && (
                    <div
                      style={{
                        flex: 1,
                        height: 2,
                        background: index < currentStep
                          ? 'linear-gradient(90deg, #7c6fcd, #9b59b6)'
                          : '#e8e8e8',
                        marginBottom: 22,
                        transition: 'background 0.3s',
                      }}
                    />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Card content */}
        <div
          style={{
            background: '#fff',
            borderRadius: 12,
            boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
            padding: '32px',
          }}
        >
          {/* Info alert */}
          <Alert
            type="info"
            showIcon
            message="💡 Lưu ý: Vui lòng cung cấp thông tin chính xác để đảm bảo quá trình xét duyệt diễn ra nhanh chóng."
            style={{
              marginBottom: 28,
              borderRadius: 8,
              background: '#e6f4ff',
              border: '1px solid #91caff',
            }}
          />

          {/* Step content */}
          <div style={{ minHeight: 320 }}>{renderStepContent()}</div>

          {/* Navigation buttons */}
          <div
            style={{
              marginTop: 32,
              paddingTop: 20,
              borderTop: '1px solid #f0f0f0',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <Button
              onClick={handleBack}
              disabled={isFirstStep}
              size="large"
              icon={<ArrowLeftOutlined />}
              style={{
                borderRadius: 8,
                borderColor: isFirstStep ? '#d9d9d9' : '#7c6fcd',
                color: isFirstStep ? '#bfbfbf' : '#7c6fcd',
              }}
            >
              Quay lại
            </Button>

            {!isLastStep && (
              <Space>
                <Button
                  type="primary"
                  onClick={handleNext}
                  size="large"
                  icon={<ArrowRightOutlined />}
                  iconPosition="end"
                  style={{
                    background: 'linear-gradient(135deg, #7c6fcd, #9b59b6)',
                    border: 'none',
                    borderRadius: 8,
                    fontWeight: 500,
                  }}
                >
                  Tiếp theo
                </Button>
              </Space>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoanWizard;
