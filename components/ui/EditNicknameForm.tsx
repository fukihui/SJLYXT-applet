
import React, { useState } from 'react';

interface EditNicknameFormProps {
  currentNickname: string;
  onSave: (newNickname: string) => void;
  onCancel: () => void;
}

const EditNicknameForm: React.FC<EditNicknameFormProps> = ({ currentNickname, onSave, onCancel }) => {
  const [nickname, setNickname] = useState(currentNickname);
  const NICKNAME_MAX_LENGTH = 8;

  const handleSave = () => {
    if (nickname.trim() && nickname.length <= NICKNAME_MAX_LENGTH) {
      onSave(nickname);
    }
  };

  const isSaveDisabled = nickname.trim() === '' || nickname.length > NICKNAME_MAX_LENGTH;

  return (
    <div className="space-y-4">
      <input
        type="text"
        value={nickname}
        onChange={(e) => setNickname(e.target.value)}
        placeholder="请输入昵称"
        className="w-full p-3 bg-gray-100 rounded-lg border focus:outline-none focus:ring-2 focus:ring-green-500 transition text-gray-900"
      />
      <p className={`text-right text-sm ${nickname.length > NICKNAME_MAX_LENGTH ? 'text-red-500' : 'text-gray-500'}`}>
        {nickname.length}/{NICKNAME_MAX_LENGTH}
      </p>
      <div className="flex justify-end space-x-3">
        <button onClick={onCancel} className="px-4 py-2 rounded-lg bg-gray-200 text-gray-700 hover:bg-gray-300">
          取消
        </button>
        <button
          onClick={handleSave}
          disabled={isSaveDisabled}
          className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
            isSaveDisabled ? 'bg-gray-300 text-gray-500 cursor-not-allowed' : 'bg-green-700 text-white hover:bg-green-800'
          }`}
        >
          保存
        </button>
      </div>
    </div>
  );
};

export default EditNicknameForm;
