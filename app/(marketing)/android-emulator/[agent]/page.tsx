import { notFound } from "next/navigation";
import { ArticlePage, articleMetadata } from "@/components/marketing/article-page";
import { agentGuides } from "../../../../lib/articles/coding-agents";

type Props = { params: Promise<{ agent: string }> };

export function generateStaticParams() {
  return agentGuides.map(({ slug }) => ({ agent: slug }));
}

async function guide({ params }: Props) {
  const { agent } = await params;
  return agentGuides.find(g => g.slug === agent)?.article ?? notFound();
}

export async function generateMetadata(props: Props) {
  return articleMetadata(await guide(props));
}

export default async function Page(props: Props) {
  return <ArticlePage article={await guide(props)} />;
}
