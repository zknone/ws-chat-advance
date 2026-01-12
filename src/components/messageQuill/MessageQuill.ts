import TemplateBlock from '../../core/templateBlock/TemplateBlock';
import type { MessageQuillProps } from '../../types/chat';
import { validateInput } from '../../utils/validation';
import CustomButton from '../../shared/customButton/CustomButton';
import InputItem from '../../shared/customButton/inputItem/InputItem';

class MessageQuill extends TemplateBlock<MessageQuillProps> {
  private handleAttachmentButtonClick() {
    this.setProps({
      ...this.props,
      showAttachmentMenu: !this.props.showAttachmentMenu,
    });
  }

  private updateSendButtonState = (value: string, name: string) => {
    const { sendButton } = this.children;

    if (sendButton instanceof CustomButton) {
      sendButton.setProps({
        ...this.props.sendButton,
        type: 'submit',
        isActive: validateInput(value, name),
      });
    }
  };

  constructor(props: MessageQuillProps) {
    const defaultProps: Partial<MessageQuillProps> = {
      imgIcon: {
        src: './attach-icon.svg',
        alt: '',
      },
      fileIcon: {
        src: './file-icon.svg',
        alt: '',
      },
      locationIcon: {
        src: './location-icon.svg',
        alt: '',
      },
      labels: {
        photoVideo: 'Прикрепить медиа',
        file: 'Прикрепить файл',
        location: 'Указать локацию',
      },
    };

    const tagName = 'div';
    const tagClassName = 'message-quill';

    super(
      'messageQuill',
      {
        ...defaultProps,
        ...props,
        settings: {
          withInternalID: true,
        },
      },
      tagName,
      tagClassName
    );
  }

  componentDidUpdate(_oldProps: MessageQuillProps, _newProps: MessageQuillProps): boolean {
    if (_oldProps.inputItem.value !== _newProps.inputItem.value) {
      return true;
    }
    return false;
  }

  render() {
    const { inputItem } = this.props;
    this.children.inputItem = new InputItem({
      ...this.props.inputItem,
      onFieldBlur: (value: string, name: string) => {
        if (!validateInput(value, name)) {
          this.setProps({
            ...this.props,
            inputItem: {
              ...inputItem,
              placeholder: 'Не забудьте ввести сообщение',
            },
          });
        }
        this.updateSendButtonState(value, name);
      },
      onFieldChange: (value: string, name: string) => {
        this.updateSendButtonState(value, name);
      },
    });
    this.children.attachButton = new CustomButton({
      ...this.props.attachButton,
      onClick: () => this.handleAttachmentButtonClick(),
    });

    this.children.sendButton = new CustomButton(this.props.sendButton);
    return this.compile('messageQuill', this.props);
  }
}

export default MessageQuill;
