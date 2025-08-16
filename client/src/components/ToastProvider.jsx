import React from 'react';
import { Toaster } from 'sonner';

const ToastProvider = ({ children }) => {
  return (
    <>
      {children}
      <Toaster richColors />
    </>
  );
};

export default ToastProvider;
