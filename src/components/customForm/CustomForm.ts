import TemplateBlock from '../../core/templateBlock/TemplateBlock';
import type { CustomFormProps, InputItemProps } from '../../types/chat';

import CustomButton from '../../shared/customButton/CustomButton';
import CustomLink from '../../shared/customLink/CustomLink';
import InputItem from '../../shared/customButton/inputItem/InputItem';

class CustomForm extends TemplateBlock<CustomFormProps> {
  constructor(props: CustomFormProps) {
    const defaultProps: Partial<CustomFormProps> = {
      settings: {
        withInternalID: true,
      },
    };

    const tagName = 'section';
    const tagNameClass = 'custom-form';

    super(
      'customForm',
      {
        ...defaultProps,
        ...props,
      },
      tagName,
      tagNameClass
    );
  }

  render() {
    this.children.customButton = new CustomButton(this.props.customButton);
    if (this.props.customLink) {
      this.children.customLink = new CustomLink(this.props.customLink);
    }
    const items = (this.props.inputFields ?? []).map((f: InputItemProps) => new InputItem(f));
    this.children.inputFields = items;

    return this.compile('customForm', this.props);
  }
}

export default CustomForm;
