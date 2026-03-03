import ChatWindow from '@/components/ChatWindow';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Chat - VRTX by BASED AI',
  description: 'Chat with the internet, chat with VRTXT.',
};

const Home = () => {
  return <ChatWindow />;
};

export default Home;
