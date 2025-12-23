
import React, { useState, useEffect } from 'react';
import { RefreshCw } from 'lucide-react';

interface EditPhoneFormProps {
  currentPhone: string;
  onSave: (newPhone: string) => void;
  onCancel: () => void;
}

const EditPhoneForm: React.FC<EditPhoneFormProps> = ({ currentPhone, onSave, onCancel }) => {
  const [phone, setPhone] = useState(currentPhone === '未绑定' ? '' : currentPhone);
  const [captcha, setCaptcha] = useState('');
  const [captchaInput, setCaptchaInput] = useState('');
  const [step, setStep] = useState(1); // 1 for phone, 2 for captcha

  const generateCaptcha = () => {
    setCaptcha(Math.random().toString().slice(2, 6));
  };

  useEffect(() => {
    generateCaptcha();
  }, []);

  const handleNextStep = () => {
    if (phone.match(/^\d{11}$/)) setStep(2);
  };

  const handleVerifyAndSave = () => {
    if (captchaInput === captcha) {
      onSave(phone);
    } else {
      alert('验证码错误，请重试。');
      generateCaptcha();
      setCaptchaInput('');
    }
  };

  const isNextDisabled = !phone.match(/^\d{11}$/);
  const isSaveDisabled = captchaInput.length !== 4;

  return (
    <div className="space-y-4">
      {step === 1 && (
        <>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
            maxLength={11}
            placeholder="请输入11位手机号码"
            className="w-full p-3 bg-gray-100 rounded-lg border focus:outline-none focus:ring-2 focus:ring-green-500 transition text-gray-900"
          />
          <div className="flex justify-end space-x-3">
            <button onClick={onCancel} className="px-4 py-2 rounded-lg bg-gray-200 text-gray-700 hover:bg-gray-300">
              取消
            </button>
            <button
              onClick={handleNextStep}
              disabled={isNextDisabled}
              className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                isNextDisabled ? 'bg-gray-300 text-gray-500 cursor-not-allowed' : 'bg-green-700 text-white hover:bg-green-800'
              }`}
            >
              下一步
            </button>
          </div>
        </>
      )}
      {step === 2 && (
        <>
          <p className="text-sm text-gray-600">
            为手机号 <span className="font-semibold">{phone}</span> 输入图形验证码。
          </p>
          <div className="flex items-center space-x-2">
            <input
              type="text"
              value={captchaInput}
              onChange={(e) => setCaptchaInput(e.target.value)}
              maxLength={4}
              placeholder="验证码"
              className="flex-1 p-3 bg-gray-100 rounded-lg border focus:outline-none focus:ring-2 focus:ring-green-500 transition text-gray-900"
            />
            <div className="bg-gray-200 p-2 rounded-lg font-mono text-xl tracking-widest select-none italic" style={{backgroundImage: 'url(https://www.transparenttextures.com/patterns/lined-paper.png)'}}>
                {captcha}
            </div>
            <button onClick={generateCaptcha} className="p-2 text-gray-500 hover:text-green-700">
                <RefreshCw size={20} />
            </button>
          </div>
          <div className="flex justify-end space-x-3">
            <button onClick={() => setStep(1)} className="px-4 py-2 rounded-lg bg-gray-200 text-gray-700 hover:bg-gray-300">
              上一步
            </button>
            <button
              onClick={handleVerifyAndSave}
              disabled={isSaveDisabled}
              className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                isSaveDisabled ? 'bg-gray-300 text-gray-500 cursor-not-allowed' : 'bg-green-700 text-white hover:bg-green-800'
              }`}
            >
              验证并绑定
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default EditPhoneForm;
