interface CardProps {
    dataName: string;
    data : number;

}

const DrawCards = ( {dataName , data } : CardProps ) => {
    return (
    <>
    <div className="p-4 text-xl font-bold text-right">
        <p>
            {dataName}
        </p>
        <p className="font-semibold text-right">
            {data}
        </p>
    </div>
    </>
    )
}

interface CardsProps {
    dataName : string;
    data : number;

}

const Cards = ({dataName, data } : CardsProps) => {
  return (
    <div className="col-span-4 border border-stone-500 rounded-xl">
      <DrawCards  dataName={dataName} data = {data} />
    </div>
  )
}


export default Cards

