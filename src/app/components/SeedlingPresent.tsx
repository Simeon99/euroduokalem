import React from 'react'
import type { FruitData, Subvariety } from '@/lib/seedlingDetail'
import { Translation } from '../[lang]/dictionaries';
import SeedlingPresentationTipe1 from './SeedlingPresentationTipe1';
import SeedlingPresentMenu from './SeedlingPresentMenu';

/**
 * Variety picker beside the variety itself. Below 1080px the picker collapses
 * to a scrolling row above the panel, so the two-column split is the only
 * thing that changes — both breakpoints render the same markup.
 */
const SeedlingPresent = ({ selectedData, fruitData, setSelected, t }: { selectedData: Subvariety, fruitData: FruitData, setSelected: (value: Subvariety) => void, t: Translation }) => {

    return (
        <div className='flex flex-row max-lsw:flex-col gap-12 max-lsw:gap-8'>
            <SeedlingPresentMenu selected={selectedData} setSelected={setSelected} fruitData={fruitData} t={t} />
            {/* Keyed on the variety so the panel replays its entrance when the
                selection changes — the swap is otherwise silent, and on desktop
                it happens outside where the pointer is. */}
            <SeedlingPresentationTipe1 key={selectedData.subvariety} selectedData={selectedData} t={t} />
        </div>
    )
}

export default SeedlingPresent
