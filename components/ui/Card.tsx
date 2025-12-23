
import React from 'react';
import { Template } from '../../types';
import Tag from './Tag';

interface CardProps {
  template: Template;
  onSelect: () => void;
}

const Card: React.FC<CardProps> = ({ template, onSelect }) => {
  return (
    <div onClick={onSelect} className="bg-white rounded-2xl shadow-sm overflow-hidden hover:shadow-lg transition-shadow duration-300 cursor-pointer border border-gray-100 relative">
      <div className="relative">
        <img className="h-44 w-full object-cover" src={template.coverImage} alt={template.name} />
        
        <div
          className={`absolute top-3 right-3 text-sm font-bold px-3 py-1 rounded-full shadow-md ${
            template.price === '免费'
              ? 'bg-green-100 text-green-800'
              : 'bg-white/90 backdrop-blur-sm text-gray-800'
          }`}
        >
          {template.price}
        </div>
      </div>
      <div className="p-5">
        <h3 className="text-lg font-bold text-gray-800 truncate">{template.name}</h3>
        <p className="mt-1 text-gray-500 text-sm h-10 overflow-hidden leading-relaxed">{template.description}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {template.tags.map(tag => <Tag key={tag} label={tag} />)}
        </div>
      </div>
    </div>
  );
};

export default Card;
