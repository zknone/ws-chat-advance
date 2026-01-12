import ChatList from '../../components/chatList/ChatList';
import ChatMenu from '../../components/chatMenu/ChatMenu';
import CustomForm from '../../components/customForm/CustomForm';
import CustomLink from '../../components/customLink/CustomLink';
import MessageList from '../../components/messageList/MessageList';
import MessageQuill from '../../components/messageQuill/MessageQuill';
import Search from '../../components/search/Search';
import { ROUTES } from '../../consts/routes';
import chatController from '../../services/chat/chatService';
import router from '../../core/routerEngine/router';
import socketOrchestration from '../../core/socket/socketOrchestration';
import store from '../../core/store/store';
import TemplatePage from '../../core/templatePage/TemplatePage';
import { mainPageDefaultProps } from '../../consts/chat';
import type { StoreListener } from '../../types/core';
import { PAGE, type MainPageProps } from '../../types/pages';
import type { IStore } from '../../types/store';
import getDataFromInputs from '../../utils/getDataFromInputs';
import { validateInput } from '../../utils/validation';
import { newChatFormProps } from '../../consts/components';

const insideFormClassName = 'custom-form';
const tagName = 'section';
const pageClassName = 'main-page';

class MainPage extends TemplatePage<MainPageProps> {
  unsubscribe: StoreListener;

  private submitHandler = (e: Event) => {
    e.preventDefault();

    const { message } = getDataFromInputs('message-quill__form');

    const isValidated = validateInput(message, 'message');

    const chatId = this.props.query?.id;

    const input = document.querySelector('.message-quill__form input') as HTMLInputElement | null;
    if (!input) return;
    input.value = '';
    requestAnimationFrame(() => {
      (input as HTMLInputElement | null)?.focus();
    });

    if (isValidated && chatId) {
      socketOrchestration.sendMessage(Number.parseInt(chatId, 10), message);
    } else if (this.props.chosenChat) {
      throw new Error('Ошибка определения чата');
    } else {
      throw new Error('Пустое или невалидное поле сообщения');
    }
  };

  constructor(props: MainPageProps) {
    super({
      page: PAGE.MAIN,
      settings: {
        withInternalID: true,
      },
      tagName,
      tagClassName: pageClassName,
      customLink: mainPageDefaultProps.customLink,
      search: mainPageDefaultProps.search,
      chatMenu: mainPageDefaultProps.chatMenu,
      chatList: [],
      messageQuill: mainPageDefaultProps.messageQuill,
      query: props.query,
    });

    this.unsubscribe = store.subscribe((state: IStore) => {
      const { user } = state;
      const chats = state.chats ?? [];
      const messages = state.messages ?? {};

      const { query } = state;
      const digitId = query?.id ?? null;

      const messageList = digitId ? messages[Number(digitId)] : [];

      if (!user) return;

      if (digitId) {
        const stringId = digitId.toString();
        this.setProps({
          ...this.props,
          chatList: chats,
          makeNewChat: !chats?.length,
          query: { id: stringId },
          messageList,
        });
      } else {
        this.setProps({
          ...this.props,
          chatList: chats,
          makeNewChat: true,
        });
      }
    });
  }

  async componentDidMount(): Promise<void> {
    if (!store.getState().chats) {
      await chatController.getChats();
    }
    const { user, chats, query } = store.getState();
    const { id: userId } = user!;

    const activeChat = query?.id ?? null;

    if (chats && activeChat && !socketOrchestration.isConnected(Number(activeChat)) && userId) {
      const { token } = await chatController.getChatToken(Number(activeChat));
      socketOrchestration.addNewSocket({
        userId,
        chatId: Number(activeChat),
        token,
      });
    }
  }

  protected gatherChildren() {
    const messageList = this.props.messageList ?? [];

    this.children.customLink = new CustomLink({
      ...this.props.customLink,
      settings: { withInternalID: true },
    });

    this.children.search = new Search({
      ...this.props.search,
      settings: { withInternalID: true },
    });

    const chatList = Array.isArray(this.props.chatList) ? this.props.chatList : [];

    this.children.chatList = new ChatList({
      ...this.props,
      chatList,
      settings: { withInternalID: true },
    });

    const queryId = store.getState()?.query?.id;

    const exactChat = chatList.find(
      (item) => item?.id.toString() === (queryId != null ? queryId.toString() : '')
    );

    this.children.chatMenu = new ChatMenu({
      ...this.props.chatMenu,
      chat: exactChat!,
      modalOpen: null,
    });

    if (messageList) {
      this.children.messageList = new MessageList({
        ...this.props,
        messageList,
        settings: { withInternalID: true },
      });
    }

    const messageQuillProps = {
      ...this.props.messageQuill,
      settings: { withInternalID: true },
      events: {
        submit: {
          handler: this.submitHandler,
        },
      },
      inputItem: {
        ...this.props.messageQuill.inputItem,
        value: null,
      },
    };

    if (this.children.messageQuill) {
      (this.children.messageQuill as MessageQuill).setProps({
        ...messageQuillProps,
      });
      const input = document.querySelector('.message-quill__form input') as HTMLInputElement | null;
      if (!input) return;
      input.value = '';
      requestAnimationFrame(() => {
        const inputForFocus = document.querySelector(
          '.message-quill__form input'
        ) as HTMLInputElement | null;
        inputForFocus?.focus();
      });
    } else {
      this.children.messageQuill = new MessageQuill(messageQuillProps);
    }

    const customFormPropsWithHook = {
      ...newChatFormProps,
      events: {
        submit: {
          handler: async (e: Event) => {
            e.preventDefault();
            const data = getDataFromInputs(insideFormClassName);
            const { id: chatId } = await chatController.createNewChat(data.title);
            router.go({
              pathname: ROUTES.messenger,
              query: { id: chatId.toString() },
            });
          },
        },
      },
    };

    this.children.customForm = new CustomForm(customFormPropsWithHook);
  }
}

export default MainPage;
