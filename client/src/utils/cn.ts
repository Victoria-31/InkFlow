import { createCn } from 'cn/config';

// cn would read text-body / text-small / text-title as colors and drop them
export const cn = createCn({
  extend: { classGroups: { 'font-size': [{ text: ['body', 'small', 'title'] }] } },
});
