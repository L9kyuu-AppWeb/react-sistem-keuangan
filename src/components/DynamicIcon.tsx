/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import * as Icons from 'lucide-react';

interface DynamicIconProps {
  name: string;
  className?: string;
  id?: string;
}

export const DynamicIcon: React.FC<DynamicIconProps> = ({ name, className, id }) => {
  const IconComponent = (Icons as any)[name];
  if (!IconComponent) {
    return <Icons.HelpCircle className={className} id={id} />;
  }
  return <IconComponent className={className} id={id} />;
};
