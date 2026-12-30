export default async () => {
  const request = await fetch('../data.json');

  if (!request.ok) {
    console.log('error occurred while fetching for products');
    throw new Error('Failed fetching for products');
  }

  const data = await request.json();

  return data;
};
