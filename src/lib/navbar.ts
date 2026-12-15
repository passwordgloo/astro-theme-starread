/**
 * 导航栏工具
 */
import type { NavItem } from '../../scripts/type/config';

/** 转换后的嵌套导航节点 */
export interface NestedNavItem {
  name?: string;
  text?: string;
  href?: string;
  icon?: string;
  items?: NestedNavItem[];
}

/**
 * 将扁平 + indent 的导航配置转换为嵌套结构
 *
 * 配置里按多级列表书写（indent 表示层级）可读性更好，
 * 渲染时再还原成组件需要的父子结构。
 */
export function flattenNavbarToNested(flatNavbar: NavItem[] = []): NestedNavItem[] {
  const result: NestedNavItem[] = [];
  const stack: NestedNavItem[] = [];

  flatNavbar.forEach((item) => {
    const indent = item.indent || 0;

    while (stack.length > indent) {
      stack.pop();
    }

    const navItem: NestedNavItem = {
      name: item.name,
      text: item.name,
      icon: item.icon,
      href: item.href,
    };

    const parent = stack[stack.length - 1];

    if (item.href) {
      if (!parent) {
        result.push(navItem);
      } else {
        parent.items = parent.items || [];
        parent.items.push({
          text: item.name,
          link: item.href,
          icon: item.icon,
        } as NestedNavItem);
      }
      return;
    }

    if (!parent) {
      result.push(navItem);
    } else {
      parent.items = parent.items || [];
      parent.items.push(navItem);
    }
    stack.push(navItem);
  });

  return result;
}
