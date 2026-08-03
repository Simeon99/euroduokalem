'use client'

import React, { useState } from 'react'
import SeedlingPresent from './SeedlingPresent';
import { Translation } from '../[lang]/dictionaries';
import SeedlingPresentGrapevineRoses from './SeedlingPresentGrapevineRoses';
import type {
    FruitData,
    FruitDataRoseGrapevine,
    Subvariety,
    SubvarietyRoseGrapevine,
} from '@/lib/seedlingDetail';

/**
 * Holds nothing but the selected variety.
 *
 * The data arrives from the server page, so there is no fetch, no loading
 * state and no skeleton here any more — the first variety is already rendered
 * in the HTML the browser receives, and this component only takes over when
 * someone picks a different one. Exactly one of the two data props is
 * non-null; the page decides which dataset the slug belongs to.
 */
const Seedling = ({ t, fruitData, grapevineRosesData }: {
    t: Translation,
    fruitData: FruitData | null,
    grapevineRosesData: FruitDataRoseGrapevine | null,
}) => {

    const [selected, setSelected] = useState<Subvariety | null>(
        fruitData?.subvarietys[0] ?? null
    );
    const [selectedVine, setSelectedVine] = useState<SubvarietyRoseGrapevine | null>(
        grapevineRosesData?.subvarietys[0] ?? null
    );

    if (fruitData && selected) {
        return (
            <SeedlingPresent
                selectedData={selected}
                fruitData={fruitData}
                setSelected={setSelected}
                t={t}
            />
        );
    }

    if (grapevineRosesData && selectedVine) {
        return (
            <SeedlingPresentGrapevineRoses
                selectedData={selectedVine}
                fruitData={grapevineRosesData}
                setSelected={setSelectedVine}
                t={t}
            />
        );
    }

    return null;
}

export default Seedling
