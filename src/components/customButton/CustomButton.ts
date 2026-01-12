import router from '../../core/routerEngine/router';
import TemplateBlock from '../../core/templateBlock/TemplateBlock';
import type { ButtonVariants, Colors, CustomButtonProps } from '../../types/chat';

const COLOR_CLASSES: Record<Colors, string> = {
  blue: 'custom-button--color-blue',
  red: 'custom-button--color-red',
  white: 'custom-button--color-white',
};

const VARIANT_CLASSES: Record<ButtonVariants, string> = {
  primary: '',
  icon: 'custom-button--icon',
  link: 'custom-button--link',
};

const getButtonClassName = (props: CustomButtonProps) => {
  const color = props.color ?? 'blue';
  const variant = props.variant ?? 'primary';
  const activeClass =
    props.isActive === true
      ? 'custom-button--active'
      : props.isActive === false
        ? 'custom-button--inactive'
        : '';

  return `custom-button ${COLOR_CLASSES[color]} ${VARIANT_CLASSES[variant]} ${activeClass}`.trim();
};

class CustomButton extends TemplateBlock<CustomButtonProps> {
  constructor(props: CustomButtonProps) {
    const defaultProps: Partial<CustomButtonProps> = {
      type: 'button',
      variant: 'primary',
      color: 'blue',
    };

    const resultedProps = {
      ...defaultProps,
      ...props,
      settings: {
        withInternalID: true,
      },
    };

    const { variant } = resultedProps;

    const tagName = variant === 'link' ? 'a' : 'button';
    const tagClassName = getButtonClassName(resultedProps);

    const clickHandler = (e: Event) => {
      const { path, onClick } = resultedProps;
      if (path && variant === 'link') {
        e.preventDefault();
        if (onClick) {
          onClick(e);
        }
        router.go(path);
      } else if (onClick) {
        onClick(e);
      }
    };

    super(
      'customButton',
      {
        ...resultedProps,
        events: {
          ...(resultedProps.events ?? {}),
          click: { handler: clickHandler },
        },
      },
      tagName,
      tagClassName
    );
  }

  componentDidMount(): void {
    this.applyState(this.props);
  }

  componentDidUpdate(_oldProps: CustomButtonProps, newProps: CustomButtonProps): boolean {
    this.applyState(newProps);
    return false;
  }

  private applyState(props: CustomButtonProps) {
    if (this.element) {
      this.element.className = getButtonClassName(props);
    }

    if (this.element instanceof HTMLButtonElement) {
      if (typeof props.isActive === 'boolean') {
        this.element.disabled = !props.isActive;
      } else {
        this.element.disabled = false;
      }
    }

    if (this.element instanceof HTMLAnchorElement) {
      if (props.isActive === false) {
        this.element.setAttribute('aria-disabled', 'true');
        this.element.tabIndex = -1;
      } else {
        this.element.removeAttribute('aria-disabled');
        this.element.tabIndex = 0;
      }
    }
  }

  render() {
    return this.compile('customButton', this.props);
  }
}

export default CustomButton;
